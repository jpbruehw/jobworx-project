import axios from "axios";

//const BASE_URL = "https://jobworx-api.azurewebsites.net";

const BASE_URL = "http://localhost:3001"

/** API Class.
 *
 * Static class tying together methods used to get/send to to the API.
 * There shouldn't be any frontend-specific stuff here, and there shouldn't
 * be any API-aware stuff elsewhere in the frontend.
 *
 */

class JobWorxApi {
  // the token for interactive with the API will be stored here.
  static token;

  static async request(endpoint, data = {}, method = "get") {
    console.debug("API Call:", endpoint, data, method);

    // there are multiple ways to pass an authorization token, this is how you pass it in the header.
    // this has been provided to show you another way to pass the token. you are only expected to read this code for this project.
    const url = `${BASE_URL}/${endpoint}`;
    const headers = { Authorization: `Bearer ${JobWorxApi.token}` };
    const params = method === "get" ? data : {};

    try {
      return (await axios({ url, method, data, params, headers })).data;
    } catch (err) {
      console.error("API Error:", err.response);
      let message = err.response.data.error.message;
      throw Array.isArray(message) ? message : [message];
    }
  }

  // individual API routes

  /** Get details on a company by handle. */
  static async getCompany(handle) {
    let res = await this.request(`companies/${handle}`);
    return res.company;
  }
  /** Get the current user. */
  static async getCurrUser(username) {
    let res = await this.request(`users/${username}`);
    return res.user;
  }
  /** Get companies (filtered by name if not undefined) */
  static async getCompanies(data) {
    let res = await this.request("companies", data);
    return res.companies;
  }
  /** Create new company */
  static async createCompany(data) {
    let res = await this.request("companies", data, "post");
    return res.company;
  }
  /** Delete a company */
  static async deleteCompany(handle) {
    let res = await this.request(`companies/${handle}`, {}, "delete");
    return res.deletedCompany;
  }
  /** Update a company's information */
  static async updateCompany(handle, data) {
    let res = await this.request(`companies/${handle}`, data, "patch");
    return res.company;
  }
  /** Get list of jobs (filtered by title if not undefined) */
  static async getJobs(data) {
    let res = await this.request("jobs", data);
    return res.jobs;
  }
  /** Get a single job based on id */
  static async getJob(id) {
    let res = await this.request(`jobs/${id}`);
    return res.job;
  }
  /** Apply to a job */
  static async applyToJob(username, jobId) {
    await this.request(`users/${username}/jobs/${jobId}`, {}, "post");
  }
  /** Create a new job */
  static async createJob(data) {
    let res = await this.request("jobs", data, "post");
    return res.job;
  }
  /** Edit an existing job */
  static async editJobEntry(username, jobId, data) {
    let res = await this.request(
      `jobs/${username}/edit/submit/${jobId}`,
      data,
      "patch"
    );
    return res.editedJobEntry;
  }
  /** Delete a job */
  static async deleteJob(jobId) {
    let res = await this.request(`jobs/${jobId}`, {}, "delete");
    return res.deleted;
  }
  /** Get token for login from username, password. */
  static async login(data) {
    let res = await this.request("auth/token", data, "post");
    return res.token;
  }
  /** Signup for site. */
  static async register(data) {
    let res = await this.request("auth/register", data, "post");
    return res.token;
  }
  /** Delete a user */
  static async deleteUser(username) {
    let res = await this.request(`users/${username}`, {}, "delete");
    return res.delete;
  }
  /** Get users - accepts search parameters*/
  static async getUsers(data) {
    let res = await this.request("users", data);
    return res.users;
  }
  /** Save user profile page. */
  static async updateUserInfo(username, userData) {
    let res = await this.request(`users/${username}`, userData, "patch");
    return res.user;
  }
  /** Get all user info including education and work experience */
  static async getAllUserInfo(username) {
    let res = await this.request(`users/view/${username}`);
    return res.allUserInfo;
  }
  /** Create education entry */
  static async createEducationEntry(data, username) {
    let res = await this.request(
      `users/education/${username}/create`,
      data,
      "post"
    );
    return res.createdEducationEntry;
  }
  /** Get education entry */
  static async getEducationEntry(username, eduId) {
    let res = await this.request(`users/${username}/education/${eduId}`);
    return res.educationEntryData;
  }
  /** Edit education entry */
  static async editEducationEntry(username, eduId, data) {
    let res = await this.request(
      `users/${username}/education/edit/submit/${eduId}`,
      data,
      "patch"
    );
    return res.editedEducationEntry;
  }
  /** Delete education entry */
  static async deleteEducationEntry(username, eduId) {
    let res = await this.request(
      `users/${username}/education/delete/${eduId}`,
      {},
      "delete"
    );
    return res.deletedEducationEntry;
  }
  /** Get experience entry */
  static async getExperienceEntry(username, roleId) {
    let res = await this.request(`users/${username}/experience/${roleId}`);
    return res.experienceEntryData;
  }
  /** Create experience entry */
  static async createExperienceEntry(username, data) {
    let res = await this.request(
      `users/experience/${username}/create`,
      data,
      "post"
    );
    return res.createdExperienceEntry;
  }
  /** Edit experience entry */
  static async editExperienceEntry(username, roleId, data) {
    let res = await this.request(
      `users/${username}/experience/edit/submit/${roleId}`,
      data,
      "patch"
    );
    return res.editedExperienceData;
  }
  /** Delete experience entry */
  static async deleteExperienceEntry(username, roleId) {
    let res = await this.request(
      `users/${username}/experience/delete/${roleId}`,
      {},
      "delete"
    );
    return res.deletedExperienceEntry;
  }
  /** Fetch most recent jobs. */
  static async mostRecentJobs() {
    let res = await this.request("jobs/recent");
    console.log("hello from the api class")
    console.log(res)
    return res.fiveMostRecent;
  }
  /** Get the applied jobs */
  static async getAppliedJobs(username) {
    let res = await this.request(`users/${username}/jobs/applied`);
    return res.appliedJobs;
  }
  /** Get the posted jobs */
  static async getPostedJobs(username) {
    let res = await this.request(`users/${username}/jobs/posted`);
    return res.myPostedJobs;
  }
  /** Get the jobs and their applicants */
  static async getMyJobApplicants(username, company) {
    let res = await this.request(`users/${username}/${company}/applicants`);
    return res.myJobsAndApplicants;
  }
}

export default JobWorxApi;
