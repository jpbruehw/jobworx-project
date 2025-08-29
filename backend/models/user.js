"use strict";

const db = require("../db");
const bcrypt = require("bcryptjs");
const { sqlForPartialUpdate } = require("../helpers/sql");
const {
  NotFoundError,
  BadRequestError,
  UnauthorizedError,
} = require("../expressError");

const { BCRYPT_WORK_FACTOR } = require("../config.js");

/** Related functions for users. */

class User {
  /** authenticate user with username, password.
   *
   * Returns { username, first_name, last_name, email, is_admin }
   *
   * Throws UnauthorizedError is user not found or wrong password.
   **/

  static async authenticate(username, password) {
    // try to find the user first
    const result = await db.query(
      `SELECT username,
                  first_name AS "firstName",
                  last_name AS "lastName",
                  gender,
                  bio,
                  city,
                  state,
                  password,
                  linkedin_url AS "linkedinUrl",
                  email,
                  is_admin AS "isAdmin",
                  company
           FROM users
           WHERE username = $1`,
      [username]
    );

    const user = result.rows[0];

    if (user) {
      // compare hashed password to a new hash from password
      const isValid = await bcrypt.compare(password, user.password);
      if (isValid === true) {
        delete user.password;
        return user;
      }
    }

    throw new UnauthorizedError("Invalid username/password");
  }

  /** Register user with data.
   *
   * Returns { username, firstName, lastName, email, isAdmin }
   *
   * Throws BadRequestError on duplicates.
   **/

  static async register({
    username,
    firstName,
    lastName,
    city,
    state,
    password,
    email,
    isAdmin,
  }) {
    const duplicateCheck = await db.query(
      `SELECT username
           FROM users
           WHERE username = $1`,
      [username]
    );

    if (duplicateCheck.rows[0]) {
      throw new BadRequestError(`Duplicate username: ${username}`);
    }

    const hashedPassword = await bcrypt.hash(password, BCRYPT_WORK_FACTOR);

    const result = await db.query(
      `INSERT INTO users
           (username,
            first_name,
            last_name,
            city,
            state,
            password,
            email,
            is_admin)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           RETURNING username,
                first_name AS "firstName",
                last_name AS "lastName",
                gender,
                bio,
                city,
                state,
                linkedin_url AS "linkedinUrl",
                email,
                encode(bytea_profile_pic, 'base64') AS "byteaProfilePic",
                encode(bytea_resume, 'base64') AS "byteaResume",
                is_admin AS "isAdmin",
                company`,
      [
        username,
        firstName,
        lastName,
        city,
        state,
        hashedPassword,
        email,
        isAdmin,
      ]
    );

    const user = result.rows[0];

    return user;
  }

  static async findAll(searchFilters = {}) {
    let queryComponents = [
      `SELECT username,
              first_name AS "firstName",
              last_name AS "lastName",
              bio,
              city,
              state,
              email
       FROM users`,
    ];

    let whereExpressions = [];
    let queryValues = [];

    // Extract conditions from the filters
    const { firstName, lastName, city, state } = searchFilters;

    // Set up query values
    if (firstName !== undefined) {
      queryValues.push(`%${firstName}%`);
      whereExpressions.push(`first_name ILIKE $${queryValues.length}`);
    }
    if (lastName !== undefined) {
      queryValues.push(`%${lastName}%`);
      whereExpressions.push(`last_name ILIKE $${queryValues.length}`);
    }
    if (city !== undefined) {
      queryValues.push(`%${city}%`);
      whereExpressions.push(`city ILIKE $${queryValues.length}`);
    }

    if (state !== undefined) {
      queryValues.push(state);
      whereExpressions.push(`state = $${queryValues.length}`);
    }

    // Join where expressions
    if (whereExpressions.length > 0) {
      queryComponents.push("WHERE " + whereExpressions.join(" AND "));
    }

    // Finalize query and return results
    queryComponents.push("ORDER BY username");

    const query = queryComponents.join(" ");

    const usersRes = await db.query(query, queryValues);
    return usersRes.rows;
  }

  /** Given a username, return data about user.
   *
   * Returns { username, first_name, last_name, is_admin, jobs }
   *   where jobs is { id, title, company_handle, company_name, state }
   *
   * Throws NotFoundError if user not found.
   **/

  static async get(username) {
    const userRes = await db.query(
      `SELECT username,
                  first_name AS "firstName",
                  last_name AS "lastName",
                  gender,
                  bio,
                  city,
                  state,
                  linkedin_url AS "linkedinUrl",
                  email,
                  is_admin AS "isAdmin",
                  company
           FROM users
           WHERE username = $1`,
      [username]
    );

    const user = userRes.rows[0];

    if (!user) throw new NotFoundError(`No user: ${username}`);

    const userApplicationsRes = await db.query(
      `SELECT a.job_id
           FROM applications AS a
           WHERE a.username = $1`,
      [username]
    );

    user.applications = userApplicationsRes.rows.map((a) => a.job_id);
    return user;
  }

  /** Update user data with `data`.
   *
   * This is a "partial update" --- it's fine if data doesn't contain
   * all the fields; this only changes provided ones.
   *
   * Data can include:
   *   { firstName, lastName, password, email, isAdmin }
   *
   * Returns { username, firstName, lastName, email, isAdmin }
   *
   * Throws NotFoundError if not found.
   *
   * WARNING: this function can set a new password or make a user an admin.
   * Callers of this function must be certain they have validated inputs to this
   * or a serious security risks are opened.
   */

  static async update(username, data) {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, BCRYPT_WORK_FACTOR);
    }

    const { setCols, values } = sqlForPartialUpdate(data, {
      firstName: "first_name",
      lastName: "last_name",
      isAdmin: "is_admin", // consider implementing functionality to downgrade account from enterprise to personal
      linkedinUrl: "linkedin_url",
      byteaResume: "bytea_resume",
      byteaProfilePic: "bytea_profile_pic",
    });
    const usernameVarIdx = "$" + (values.length + 1);

    const querySql = `UPDATE users 
                      SET ${setCols} 
                      WHERE username = ${usernameVarIdx} 
                      RETURNING username,
                                first_name AS "firstName",
                                last_name AS "lastName",
                                gender,
                                bio,
                                city,
                                state,
                                linkedin_url AS "linkedinUrl",
                                email,
                                encode(bytea_profile_pic, 'base64') AS "byteaProfilePic",
                                encode(bytea_resume, 'base64') AS "byteaResume",
                                is_admin AS "isAdmin",
                                company`;
    const result = await db.query(querySql, [...values, username]);
    const user = result.rows[0];

    if (!user) throw new NotFoundError(`No user: ${username}`);

    delete user.password;
    return user;
  }

  /** Delete given user from database; returns undefined. */

  static async remove(username) {
    let result = await db.query(
      `DELETE
           FROM users
           WHERE username = $1
           RETURNING username`,
      [username]
    );
    const user = result.rows[0];

    if (!user) throw new NotFoundError(`No user: ${username}`);
  }

  /** Apply for job: update db, returns undefined.
   *
   * - username: username applying for job
   * - jobId: job id
   **/

  static async applyToJob(username, jobId) {
    const preCheck = await db.query(
      `SELECT id
           FROM jobs
           WHERE id = $1`,
      [jobId]
    );
    const job = preCheck.rows[0];

    if (!job) throw new NotFoundError(`No job: ${jobId}`);

    const preCheck2 = await db.query(
      `SELECT username
           FROM users
           WHERE username = $1`,
      [username]
    );
    const user = preCheck2.rows[0];

    if (!user) throw new NotFoundError(`No username: ${username}`);

    await db.query(
      `INSERT INTO applications (job_id, username)
           VALUES ($1, $2)`,
      [jobId, username]
    );
  }

  /** Get applications
   * - username to query the table
   */
  static async getAppliedJobs(username) {
    const preCheck = await db.query(
      `SELECT username
           FROM users
           WHERE username = $1`,
      [username]
    );
    const user = preCheck.rows[0];

    if (!user) throw new NotFoundError(`No username: ${username}`);

    const appliedJobsRes = await db.query(
      `SELECT j.id,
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
        j.date_created AS "dateCreated",
        c.name AS "companyName"
      FROM jobs j
      JOIN companies c
        ON c.handle = j.company_handle
      JOIN applications a
        ON a.job_id = j.id
      WHERE a.username = $1`,
      [username]
    );
    const appliedJobs = appliedJobsRes.rows;

    return appliedJobs;
  }
  /** Get posted jobs */
  static async getMyJobs(username) {
    const myPostedJobsRes = await db.query(
      `SELECT j.id,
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
              j.date_created AS "dateCreated"
      FROM jobs j
      JOIN users u
        ON j.company_handle = u.company
      WHERE u.username = $1`,
      [username]
    );
    const myPostedJobs = myPostedJobsRes.rows;
    return myPostedJobs;
  }

  /** Get all user data */
  static async getAllUserInfo(username) {
    const preCheck = await db.query(
      `SELECT username
           FROM users
           WHERE username = $1`,
      [username]
    );
    const user = preCheck.rows[0];

    if (!user) throw new NotFoundError(`No username: ${username}`);

    // Query database to get information
    // includes resume, profile pic, education, work exp
    const [profileDataResult, experienceDataResult, educationDataResult] =
      await Promise.all([
        db.query(
          `SELECT u.username,
                u.first_name AS "firstName",
                u.last_name AS "lastName",
                u.gender,
                u.bio,
                u.city,
                u.state,
                u.linkedin_url AS "linkedinUrl",
                u.email
            FROM users u
              WHERE u.username = $1`,
          [username]
        ),
        db.query(
          `SELECT e.id,
                e.role,
                e.role_start AS "roleStart",
                e.role_end AS "roleEnd",
                e.description,
                e.company
            FROM experience e
              WHERE e.username = $1
            ORDER BY role_end DESC`,
          [username]
        ),
        db.query(
          `SELECT e.id AS "eduId",
                e.institution,
                e.edu_start AS "eduStart",
                e.edu_end AS "eduEnd",
                e.type AS "eduType"
            FROM education e
              WHERE e.username = $1
            ORDER BY edu_end ASC`,
          [username]
        ),
      ]);
    // Extract data from the query results
    const profileData = profileDataResult.rows[0];
    const experienceData = experienceDataResult.rows;
    const educationData = educationDataResult.rows;

    // Create user object to send in response
    const allUserData = {
      profileData,
      experienceData,
      educationData,
    };

    return allUserData;
  }

  /** Get applicants for job */
  static async getMyJobCandidates(username, companyHandle) {
    // Check that the user is authorized to get the applicants
    const preCheck = await db.query(
      `SELECT u.company 
        FROM users u
       WHERE u.username = $1`,
      [username]
    );
    const userCompany = preCheck.rows[0];

    if (userCompany.company !== companyHandle) {
      throw new UnauthorizedError("User not authorized to retrieve data.");
    }

    const jobApplicantsResults = await db.query(
      `SELECT j.title,
        u.username,
        u.first_name AS "firstName",
        u.last_name AS "lastName",
        u.email,
        u.bio,
        u.city,
        u.state
      FROM jobs j
      LEFT JOIN applications a
        ON a.job_id = j.id
      LEFT JOIN users u
        ON u.username = a.username
      WHERE j.company_handle = $1
      ORDER BY j.title`,
      [companyHandle]
    );

    const jobApplicants = jobApplicantsResults.rows;
    return jobApplicants;
  }

  /** Create Education entry */
  static async createEducationEntry(username, data) {
    // Check that the user exists
    const preCheck = await db.query(
      `SELECT username
            FROM users
           WHERE username = $1`,
      [username]
    );
    const user = preCheck.rows[0];

    if (!user) throw new NotFoundError(`No username: ${username}`);

    const res = await db.query(
      `INSERT INTO education
          (username,
            edu_start,
            edu_end,
            institution,
            type)
          VALUES($1, $2, $3, $4, $5)
          RETURNING username,
                      edu_start AS "eduStart",
                      edu_end AS "eduEnd",
                      institution,
                      type AS "eduType"`,
      [username, data.eduStart, data.eduEnd, data.institution, data.eduType]
    );
    const createdEducationEntry = res.rows[0];
    return createdEducationEntry;
  }
  /** Get education entry
   *  Ensure the education entry is made by the user
   */
  static async getEducationEntry(username, eduId) {
    // Query the education entry
    const educationEntryResult = await db.query(
      `SELECT id AS "eduId",
                 username,
                 edu_start AS "eduStart",
                 edu_end AS "eduEnd",
                 institution,
                 type AS "eduType"
          FROM education
            WHERE id = $1`,
      [eduId]
    );
    // Extract the result and ensure it is made by the user
    const educationEntryData = educationEntryResult.rows[0];
    if (educationEntryData.username !== username) {
      throw new UnauthorizedError("User not allowed to get this entry.");
    }
    return educationEntryData;
  }
  /** Update education entry
   * Ensure the education entry is made by the user
   */
  static async updateEducationEntry(username, eduId, data) {
    // Ensure user is authorized to edit
    const checkAuthorized = await db.query(
      `SELECT username, id
          FROM education
          WHERE id = $1`,
      [eduId]
    );
    if (checkAuthorized.rows[0].username !== username) {
      throw new UnauthorizedError("User not allowed to edit this entry.");
    }
    // set up columns for update
    const { setCols, values } = sqlForPartialUpdate(data, {
      eduType: "type",
      eduStart: "edu_start",
      eduEnd: "edu_end",
    });
    const idVarIdx = "$" + (values.length + 1);

    const querySql = `UPDATE education
                      SET ${setCols}
                      WHERE id = ${idVarIdx}
                      RETURNING id AS "eduId"`;
    const result = await db.query(querySql, [...values, eduId]);
    const editedEducationEntry = result.rows[0];
    return editedEducationEntry;
  }
  /** Delete the education entry
   *  Ensure the education entry is made by the user
   */
  static async deleteEducationEntry(username, eduId) {
    // Ensure user is authorized to edit
    const checkAuthorized = await db.query(
      `SELECT username, id
          FROM education
          WHERE id = $1`,
      [eduId]
    );
    if (checkAuthorized.rows[0].username !== username) {
      throw new UnauthorizedError("User not allowed to delete this entry.");
    }

    const deletionResult = await db.query(
      `DELETE FROM education
        WHERE id = $1
        RETURNING type AS "eduType"
      `,
      [eduId]
    );
    const deletedEducationEntry = deletionResult.rows[0];
    return deletedEducationEntry;
  }
  /** Create experience entry */
  static async createExperienceEntry(username, data) {
    // Check that the user exists
    const preCheck = await db.query(
      `SELECT username
        FROM users
       WHERE username = $1`,
      [username]
    );
    const user = preCheck.rows[0];

    if (!user) throw new NotFoundError(`No username: ${username}`);

    const res = await db.query(
      `INSERT INTO experience
          (username,
            role_start,
            role_end,
            role,
            description,
            company)
          VALUES($1, $2, $3, $4, $5, $6)
          RETURNING username,
                      id AS "roleId",
                      role_start AS "roleStart",
                      role_end AS "roleEnd",
                      description,
                      company`,
      [
        username,
        data.roleStart,
        data.roleEnd,
        data.role,
        data.description,
        data.company,
      ]
    );

    const newEducationEntry = res.rows[0];
    return newEducationEntry;
  }
  /** Get experience entry */
  static async getExperienceEntry(username, roleId) {
    // Ensure user is authorized to get
    const checkAuthorized = await db.query(
      `SELECT username, id
              FROM experience
              WHERE id = $1`,
      [roleId]
    );
    if (checkAuthorized.rows[0].username !== username) {
      throw new UnauthorizedError("User not allowed to get this entry.");
    }

    const res = await db.query(
      `SELECT id AS "roleId",
                  role,
                  role_start AS "roleStart",
                  role_end AS "roleEnd",
                  description,
                  company
            FROM experience
            WHERE id = $1`,
      [roleId]
    );
    const experienceEntryData = res.rows[0];
    return experienceEntryData;
  }
  /** Edit experience entry */
  static async editExperienceEntry(username, roleId, data) {
    // Ensure user is authorized to edit
    const checkAuthorized = await db.query(
      `SELECT username, id
          FROM experience
          WHERE id = $1`,
      [roleId]
    );
    if (checkAuthorized.rows[0].username !== username) {
      throw new UnauthorizedError("User not allowed to edit this entry.");
    }
    // set up columns for update
    const { setCols, values } = sqlForPartialUpdate(data, {
      roleId: "id",
      roleStart: "role_start",
      roleEnd: "role_end",
    });
    const idVarIdx = "$" + (values.length + 1);

    const querySql = `UPDATE experience
                      SET ${setCols}
                      WHERE id = ${idVarIdx}
                      RETURNING id AS "roleId"`;
    const result = await db.query(querySql, [...values, roleId]);
    const editedExperienceData = result.rows[0];
    return editedExperienceData;
  }
  /** Delete experience entry */
  static async deleteExperienceEntry(username, roleId) {
    // Ensure user is authorized to edit
    const checkAuthorized = await db.query(
      `SELECT username, id
              FROM experience
              WHERE id = $1`,
      [roleId]
    );
    if (checkAuthorized.rows[0].username !== username) {
      throw new UnauthorizedError("User not allowed to delete this entry.");
    }
    const res = await db.query(
      `DELETE FROM experience
          WHERE id = $1
          RETURNING id as "roleId"`,
      [roleId]
    );
    const deletedExperienceEntry = res.rows[0];
    return deletedExperienceEntry;
  }
}

module.exports = User;
