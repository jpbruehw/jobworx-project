"use strict";

const db = require("../db");
const { NotFoundError, UnauthorizedError } = require("../expressError");
const { sqlForPartialUpdate } = require("../helpers/sql");

/** Related functions for companies. */

class Job {
  /** Create a job (from data), update db, return new job data.
   *
   * data should be { title, salary, equity, companyHandle }
   *
   * Returns { id, title, salary, equity, companyHandle }
   **/

  static async create(data) {
    const result = await db.query(
      `INSERT INTO jobs (title,
                             description,
                             category,
                             seniority,
                             city,
                             state,
                             company_handle,
                             benefits,
                             min_salary,
                             max_salary,
                             date_created)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CURRENT_DATE)
           RETURNING title`,
      [
        data.title,
        data.description,
        data.category,
        data.seniority,
        data.city,
        data.state,
        data.companyHandle,
        data.benefits,
        data.minSalay,
        data.maxSalary,
      ]
    );
    let job = result.rows[0];

    return job;
  }

  /** Find all jobs (optional filter on searchFilters).
   *
   * searchFilters (all optional):
   * - minSalary
   * - hasEquity (true returns only jobs with equity > 0, other values ignored)
   * - title (will find case-insensitive, partial matches)
   *
   * Returns [{ id, title, salary, equity, companyHandle, companyName }, ...]
   * */

  static async findAll({
    id,
    minSalary,
    maxSalary,
    company,
    city,
    state,
    title,
    seniority,
    category,
  } = {}) {
    let query = `SELECT j.id,
                        j.title,
                        j.description,
                        j.category,
                        j.seniority,
                        j.city,
                        j.state,
                        j.company_handle AS "companyHandle",
                        j.benefits,
                        j.min_salary AS "minSalary",
                        j.max_salary AS "maxSalary",
                        j.company_handle AS "companyHandle",
                        j.date_created AS "dateCreated",
                        c.name AS "companyName"
                 FROM jobs j 
                   LEFT JOIN companies AS c 
                   ON c.handle = j.company_handle`;
    let whereExpressions = [];
    let queryValues = [];

    // For each possible search term, add to whereExpressions and
    // queryValues so we can generate the right SQL

    if (minSalary !== undefined) {
      queryValues.push(minSalary);
      whereExpressions.push(`j.min_salary >= $${queryValues.length}`);
    }

    if (maxSalary !== undefined) {
      queryValues.push(maxSalary);
      whereExpressions.push(`j.max_salary <= $${queryValues.length}`);
    }

    if (city !== undefined) {
      queryValues.push(`%${city}%`);
      whereExpressions.push(`j.city ILIKE $${queryValues.length}`);
    }

    if (state !== undefined) {
      queryValues.push(state);
      whereExpressions.push(`j.state = $${queryValues.length}`);
    }

    if (seniority !== undefined) {
      queryValues.push(seniority);
      whereExpressions.push(`j.seniority = $${queryValues.length}`);
    }

    if (category !== undefined) {
      queryValues.push(category);
      whereExpressions.push(`j.category = $${queryValues.length}`);
    }

    if (title !== undefined) {
      queryValues.push(`%${title}%`);
      whereExpressions.push(`j.title ILIKE $${queryValues.length}`);
    }

    if (company !== undefined) {
      queryValues.push(`%${company}%`);
      whereExpressions.push(`c.name ILIKE $${queryValues.length}`);
    }

    if (id !== undefined) {
      queryValues.push(parseInt(id, 10));
      whereExpressions.push(`j.id = $${queryValues.length}`);
    }

    if (whereExpressions.length > 0) {
      query += " WHERE " + whereExpressions.join(" AND ");
    }

    // Finalize query and return results

    query += " ORDER BY j.title";
    const jobsRes = await db.query(query, queryValues);
    return jobsRes.rows;
  }

  /** Given a job id, return data about job.
   *
   * Returns { id, title, salary, equity, companyHandle, company }
   *   where company is { handle, name, description, numEmployees, logoUrl }
   *
   * Throws NotFoundError if not found.
   **/

  static async get(id) {
    const jobRes = await db.query(
      `SELECT id,
                  title,
                  description,
                  category,
                  seniority,
                  city,
                  state,
                  company_handle AS "companyHandle",
                  benefits,
                  min_salary AS "minSalary",
                  max_salary AS "maxSalary",
                  date_created AS "dateCreated"
           FROM jobs
           WHERE id = $1`,
      [id]
    );

    const job = jobRes.rows[0];

    if (!job) throw new NotFoundError(`No job: ${id}`);

    const companyRes = await db.query(
      `SELECT handle,
                  name,
                  description,
                  city,
                  state,
                  num_employees AS "numEmployees",
                  website
           FROM companies
           WHERE handle = $1`,
      [job.companyHandle]
    );

    delete job.companyHandle;
    job.company = companyRes.rows[0];

    return job;
  }

  /** Update job data with `data`.
   *
   * This is a "partial update" --- it's fine if data doesn't contain
   * all the fields; this only changes provided ones.
   *
   * Data can include: { title, salary, description, equity }
   *
   * Returns { id, title, salary, companyHandle }
   *
   * Throws NotFoundError if not found.
   */

  static async update(username, id, data) {
    // Check the user is authorized to make edit
    // const authCheckRes = db.query(
    //   `SELECT u.company,
    //           j.company_handle AS "companyHandle"
    //       FROM users u
    //       JOIN jobs j ON
    //         j.company_handle = u.company
    //       WHERE u.username = $1`,
    //   [username]
    // );
    // if (!authCheckRes.rows[0]) {
    //   throw new UnauthorizedError("User is not authorized to edit job.");
    // }

    const { setCols, values } = sqlForPartialUpdate(data, {
      minSalary: "min_salary",
      maxSalary: "max_salary",
    });
    const idVarIdx = "$" + (values.length + 1);
    const querySql = `UPDATE jobs
                      SET ${setCols}
                      WHERE id = ${idVarIdx}
                      RETURNING id,
                                title,
                                description,
                                category,
                                seniority,
                                city,
                                state,
                                benefits,
                                min_salary AS "minSalary",
                                max_salary AS "maxSalary",
                                company_handle AS "companyHandle",
                                date_created AS "dateCreated"`;
    const result = await db.query(querySql, [...values, id]);
    const job = result.rows[0];

    if (!job) throw new NotFoundError(`No job: ${id}`);

    return job;
  }

  // static async update(username, id, updateData) {
  //   // Check the user is authorized to make edit
  //   const authCheckRes = db.query(
  //     `SELECT u.company,
  //                 j.company_handle AS "companyHandle"
  //             FROM users u
  //             JOIN jobs j ON
  //               j.company_handle = u.company
  //             WHERE u.username = $1`,
  //     [username]
  //   );
  //   if (!authCheckRes.rows[0]) {
  //     throw new UnauthorizedError("User is not authorized to edit job.");
  //   }
  //   try {
  //     const result = await db.query(
  //       `UPDATE jobs
  //          SET title=$2,
  //              min_salary=$3,
  //              max_salary=$4,
  //              description=$5,
  //              seniority=$6,
  //              category=$7,
  //              city=$8,
  //              state=$9,
  //              benefits=$10
  //        WHERE id = $1
  //        RETURNING *`,
  //       [id, ...Object.values(updateData)]
  //     );

  //     // Check if a row was affected
  //     if (result.rows.length === 0) {
  //       throw new NotFoundError(`No job with id: ${id}`);
  //     }

  //     return result.rows[0];
  //   } catch (e) {
  //     throw e;
  //   }
  // }

  /** Delete given job from database; returns undefined.
   *
   * Throws NotFoundError if company not found.
   **/

  static async remove(id) {
    const result = await db.query(
      `DELETE
           FROM jobs
           WHERE id = $1
           RETURNING id`,
      [id]
    );
    const job = result.rows[0];

    if (!job) throw new NotFoundError(`No job: ${id}`);
  }

  // REVIEW THIS IT MIGHT BE WORTH GETTING RID OF
  /** Get the five most recent jobs
   *  these will be posted on the home page
   */
  static async mostRecentJobs() {
    const result = await db.query(
      `SELECT id,
          title,
          min_salary AS "minSalary",
          max_salary AS "maxSalary",
          company_handle AS "companyHandle",
          date_created AS "dateCreated",
          description,
          city,
          seniority,
          state,
          benefits,
          category
        FROM jobs
          ORDER BY date_created DESC
          LIMIT 5`
    );
    console.log("hello from jobs model")
    
    const fiveMostRecent = result.rows;
    console.log(fiveMostRecent)
    return fiveMostRecent;
  }
}

module.exports = Job;
