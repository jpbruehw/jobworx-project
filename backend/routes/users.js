"use strict";

/** Routes for users. */

const jsonschema = require("jsonschema");

const express = require("express");
const {
  ensureCorrectUserOrAdmin,
  ensureAdmin,
  ensureLoggedIn,
} = require("../middleware/auth");
const { BadRequestError } = require("../expressError");
const User = require("../models/user");
const { createToken } = require("../helpers/tokens");
const userNewSchema = require("../schemas/userNew.json");
const userUpdateSchema = require("../schemas/userUpdate.json");
const userSearchSchema = require("../schemas/userSearch.json");
const newEducationSchema = require("../schemas/userNewEducation.json");
const userEducationUpdate = require("../schemas/userEducationUpdate.json");
const userNewExperienceSchema = require("../schemas/userNewExperience.json");
const userExperienceUpdateSchema = require("../schemas/userExperienceUpdate.json");

const router = express.Router();

/** POST / { user }  => { user, token }
 *
 * Adds a new user. This is not the registration endpoint --- instead, this is
 * only for admin users to add new users. The new user being added can be an
 * admin.
 *
 * This returns the newly created user and an authentication token for them:
 *  {user: { username, firstName, lastName, email, isAdmin }, token }
 *
 * Authorization required: admin
 **/

router.post("/", async function (req, res, next) {
  try {
    const validator = jsonschema.validate(req.body, userNewSchema);
    if (!validator.valid) {
      const errs = validator.errors.map((e) => e.stack);
      throw new BadRequestError(errs);
    }

    const user = await User.register(req.body);
    const token = createToken(user);
    return res.status(201).json({ user, token });
  } catch (err) {
    return next(err);
  }
});

/** GET / => { users: [ {username, firstName, lastName, email }, ... ] }
 *
 *  Can provide search filter in query:
 *  - firstName
 *  - lastName
 *  - city
 *  - state
 *
 * Authorization required: admin
 **/

router.get("/", ensureAdmin, async function (req, res, next) {
  const q = req.query;
  try {
    const validator = jsonschema.validate(q, userSearchSchema);
    if (!validator.valid) {
      const errs = validator.errors.map((e) => e.stack);
      throw new BadRequestError(errs);
    }

    const users = await User.findAll(q);
    return res.json({ users });
  } catch (err) {
    return next(err);
  }
});

/** GET /[username] => { user }
 *
 * Returns { username, firstName, lastName, isAdmin, jobs }
 *   where jobs is { id, title, companyHandle, companyName, state }
 *
 * Authorization required: admin or same user-as-:username
 **/

router.get(
  "/:username/edit",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const user = await User.get(req.params.username);
      return res.json({ user });
    } catch (err) {
      return next(err);
    }
  }
);

router.get(
  "/:username",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const user = await User.get(req.params.username);
      return res.json({ user });
    } catch (err) {
      return next(err);
    }
  }
);

/** PATCH /[username] { user } => { user }
 *
 * Data can include:
 *   { firstName, lastName, password, email }
 *
 * Returns { username, firstName, lastName, email, isAdmin }
 *
 * Authorization required: admin or same-user-as-:username
 **/

router.patch(
  "/:username",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const validator = jsonschema.validate(req.body, userUpdateSchema);
      if (!validator.valid) {
        const errs = validator.errors.map((e) => e.stack);
        throw new BadRequestError(errs);
      }
      // Extract the base64 encoded string and convert to binary if present
      if (req.body.byteaProfilePic) {
        // Convert using buffer
        const binaryProfilePic = Buffer.from(
          req.body.byteaProfilePic,
          "base64"
        );
        // Update request body
        req.body.byteaProfilePic = binaryProfilePic;
      }
      if (req.body.byteaResume) {
        // Convert using buffer
        const binaryResume = Buffer.from(req.body.byteaResume, "base64");
        // Update request body
        req.body.byteaResume = binaryResume;
      }
      const user = await User.update(req.params.username, req.body);
      return res.json({ user });
    } catch (err) {
      return next(err);
    }
  }
);

/** DELETE /[username]  =>  { deleted: username }
 *
 * Authorization required: admin or same-user-as-:username
 **/

router.delete(
  "/:username",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      await User.remove(req.params.username);
      return res.json({ deleted: req.params.username });
    } catch (err) {
      return next(err);
    }
  }
);

/** POST /[username]/jobs/[id]  { state } => { application }
 *
 * Returns {"applied": jobId}
 *
 * Authorization required: admin or same-user-as-:username
 * */

router.post(
  "/:username/jobs/:id",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const jobId = +req.params.id;
      await User.applyToJob(req.params.username, jobId);
      return res.json({ applied: jobId });
    } catch (err) {
      return next(err);
    }
  }
);

/** GET /[username]/jobs/applied
 *
 * Returns {appliedJobs}
 *
 * Authorization required: same-user-as-:username
 */
router.get(
  "/:username/jobs/applied",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const appliedJobs = await User.getAppliedJobs(req.params.username);
      return res.json({ appliedJobs });
    } catch (err) {
      return next(err);
    }
  }
);

/** GET /view/[username]
 *
 * Returns {allUserData}
 *
 * Authorization required: same-user-as-:username or admin
 */
router.get(
  "/view/:username",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const allUserInfo = await User.getAllUserInfo(req.params.username);
      return res.json({ allUserInfo });
    } catch (err) {
      return next(err);
    }
  }
);
/** GET /[username]/jobs/posted
 *
 * Returns {postedJobs}
 *
 * Authorization required: same-user-as-:username
 */
router.get(
  "/:username/jobs/posted",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const myPostedJobs = await User.getMyJobs(req.params.username);
      return res.json({ myPostedJobs });
    } catch (err) {
      return next(err);
    }
  }
);

/** Get /:username/:company/applicants
 *
 *  Returns the company's jobs and applicants
 *
 * Authorization: same user and admin
 */
router.get(
  "/:username/:company/applicants",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const myJobsAndApplicants = await User.getMyJobCandidates(
        req.params.username,
        req.params.company
      );
      return res.json({ myJobsAndApplicants });
    } catch (err) {
      return next(err);
    }
  }
);

/** EDUCATION AND EXPERIENCE ROUTES */

/** 1. EDUCATION ROUTES */

/** POST /education/:username/create
 *
 * Route to let user create new education entry
 *
 * Authorization: same user
 */
router.post(
  "/education/:username/create",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const validator = jsonschema.validate(req.body, newEducationSchema);
      if (!validator.valid) {
        const errs = validator.errors.map((e) => e.stack);
        throw new BadRequestError(errs);
      }

      const createdEducationEntry = await User.createEducationEntry(
        req.params.username,
        req.body
      );
      return res.json({ createdEducationEntry });
    } catch (err) {
      return next(err);
    }
  }
);

/** GET :username/education/:eduId
 *
 * Route to let user get a posted education entry
 *
 * Authorization: same user
 */
router.get(
  "/:username/education/:eduId",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const educationEntryData = await User.getEducationEntry(
        req.params.username,
        req.params.eduId
      );
      return res.json({ educationEntryData });
    } catch (err) {
      return next(err);
    }
  }
);

/** PATCH /:username/education/edit/submit/:eduId
 *
 * Route to let user update an education entry
 *
 * Authorization: same user
 */
router.patch(
  "/:username/education/edit/submit/:eduId",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const validator = jsonschema.validate(req.body, userEducationUpdate);
      if (!validator.valid) {
        const errs = validator.errors.map((e) => e.stack);
        throw new BadRequestError(errs);
      }

      const editedEducationEntry = await User.updateEducationEntry(
        req.params.username,
        req.params.eduId,
        req.body
      );
      return res.json({ editedEducationEntry });
    } catch (err) {
      return next(err);
    }
  }
);
/** DELETE /:username/education/delete/:eduId
 *  Route to let user delete an education entry
 *  that they made
 */
router.delete(
  "/:username/education/delete/:eduId",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const deletedEducationEntry = await User.deleteEducationEntry(
        req.params.username,
        req.params.eduId
      );
      return res.json({ deletedEducationEntry });
    } catch (err) {
      return next(err);
    }
  }
);

/** 2. EXPERIENCE ROUTES */

/** POST /experience/:username/create
 *
 *  Ensure correct user
 *
 */
router.post(
  "/experience/:username/create",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const validator = jsonschema.validate(req.body, userNewExperienceSchema);
      if (!validator.valid) {
        const errs = validator.errors.map((e) => e.stack);
        throw new BadRequestError(errs);
      }

      const createdExperienceEntry = await User.createExperienceEntry(
        req.params.username,
        req.body
      );
      return res.json({ createdExperienceEntry });
    } catch (err) {
      return next(err);
    }
  }
);
/** GET /:username/experience/:roleId
 *
 * Ensure correct user
 *
 */
router.get(
  "/:username/experience/:roleId",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const experienceEntryData = await User.getExperienceEntry(
        req.params.username,
        req.params.roleId
      );
      return res.json({ experienceEntryData });
    } catch (err) {
      return next(err);
    }
  }
);
/** PATCH /experience/edit/submit/:roleId
 *
 * Ensure correct user
 *
 */
router.patch(
  "/:username/experience/edit/submit/:roleId",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const validator = jsonschema.validate(
        req.body,
        userExperienceUpdateSchema
      );
      if (!validator.valid) {
        const errs = validator.errors.map((e) => e.stack);
        throw new BadRequestError(errs);
      }

      const editedExperienceData = await User.editExperienceEntry(
        req.params.username,
        req.params.roleId,
        req.body
      );
      return res.json({ editedExperienceData });
    } catch (err) {
      return next(err);
    }
  }
);
/** DELETE /:username/experience/delete/:roleId
 *
 * Ensure correct user
 *
 */
router.delete(
  "/:username/experience/delete/:roleId",
  ensureCorrectUserOrAdmin,
  async function (req, res, next) {
    try {
      const deletedExperienceEntry = await User.deleteExperienceEntry(
        req.params.username,
        req.params.roleId
      );
      return res.json({ deletedExperienceEntry });
    } catch (err) {
      return next(err);
    }
  }
);
module.exports = router;
