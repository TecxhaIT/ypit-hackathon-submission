const { SchoolOwner, sections, section_has_subjects, users, Settings, schools, user_preferences, StudentRecords, school_principal, Subscriptions, subscription_meta, custom_domains, activityLog, events, marking_periods, academic_calendar } = require('../models');
const { Op } = require('sequelize');
const cache = require('../config/cache.js')
const pdfParse = require('pdf-parse')
const { Buffer } = require('buffer')
const mammoth = require('mammoth')
const csvtojson = require('csvtojson')
const XLSX = require('xlsx')
const dayjs = require('dayjs')
const utc = require('dayjs/plugin/utc')
dayjs.extend(utc)

async function getOwnerSettings(req, res) {
  const user = req.user;
  let ownerId = null;
  let settings = null;
  if (!req.user) {
    return null;
  }
  else if (user.user_type == 'owner') {
    const owner = await SchoolOwner.findOne({ where: { user_id: user.id } });
    ownerId = owner.id;
  } else {
    ownerId = user.owner_id;
  }

  // get settings
  settings = await Settings.findOne({ where: { owner_id: ownerId } });
  return settings;
}
const userTypeArray = ['accountant', 'parent', 'teacher', 'admin', 'super_admin', 'principal', 'student']

function generateToken(length) {
  const letters = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'a', 'b', 'c', 'd', 'e', 'f']
  let token = ""
  let rand = ''
  for (var i = 0; i <= length - 1; i++) {
    rand = Math.round(Math.random() * (letters.length - 1))
    token += letters[rand]
  }
  return token
}
// Legacy notification functions removed — use api/services/notificationService.js + Job queue instead
function encodeStr(str) {
  return Buffer.from(str, 'binary').toString('base64')
}
function decodeStr(str) {
  return Buffer.from(str, 'base64').toString('binary')
}
async function filterUsersBySchoolId(arr, schoolId = null) {
  // this function will receive an array of users with different type of userType Values
  // and try to filter users that have the school property
  const t_schools = {
    set: null,
    arr: [],
  }
  const par_set = {
    set: null,
    arr: [],
  }
  const s_query = {
    where: { id: arr },
    attributes: {
      exclude: ['token', 'password']
    },
    // teacher can have only one section per school
    // teacher can have multiple subjects
    include: [
      { model: sections, as: 'teacher' },
      { model: section_has_subjects, as: 'teacher_subjects', include: [{ model: sections }] },
      { model: StudentRecords, as: 'wards' },
      { model: StudentRecords, as: 'student' },
      { model: school_principal, as: 'principal' }
    ],
    raw:false
  }

  const userData = await users.findAll(s_query)
  if (schoolId !== '0') {
    let newArr = []
    userData.forEach(item => {
      if (item.user_type == 'accountant' || item.user_type == 'admin' || item.user_type == 'super_admin') {
        newArr.push(item)
      }
      else if (item.user_type == 'teacher') {
        t_schools.set = new Set([
          ...item.teacher.map(i => i.school_id),
          ...item.teacher_subjects.map(i => i.section.school_id)
        ])
        t_schools.arr = Array.from(t_schools.set)
        if (t_schools.arr.includes(schoolId)) {
          newArr.push(item)
        }
      }
      else if (item.user_type == 'parent') {
        par_set.set = new Set([...item.wards].map(i => i.school_id))
        par_set.arr = Array.from(par_set.set)
        if (par_set.arr.includes(schoolId)) {
          newArr.push(item)
        }
      }
      else if (item.user_type == 'student') {
        if (item.student?.school_id == schoolId) {
          newArr.push(item)
        }
      }
      else if (item.user_type == 'principal') {
        if (item.principal?.school_id == schoolId) {
          newArr.push(item)
        }
      }
    })
    return newArr.map(item => item.id)
  }
  else {
    // return users like that
    return arr
  }
}
const getSubscriptionData = async (req, errCb = () => { }) => {
  const user = req.user;
  const userId = user.id;
  let ownerId = null;  // Use 'let' to allow reassignment

  if (user.user_type === 'owner') {
    // Get the ownerId from the SchoolOwner model
    const owner = await SchoolOwner.findOne({ where: { user_id: userId } });
    if (!owner) {
      errCb('owner not found')
    }
    ownerId = owner.id;
  } else if (user.user_type === 'master') {
    // Master users have full access, skip ownerId assignment
  } else {
    // These accounts have an owner_id field
    ownerId = user.owner_id;
  }

  // Fetch the subscription for the owner
  const subscription = await Subscriptions.findOne({ where: { owner_id: ownerId }, include: [subscription_meta] });
  if (!subscription) {
    errCb('subscription not found')
  }

  const startDate = subscription.start_date;
  const endDate = subscription.end_date;
  const paymentStatus = subscription.payment_status;
  const subscriptionMeta = subscription.subscription_metum

  return {
    startDate,
    endDate,
    paymentStatus,
    subscriptionMeta
  };
};

const activeStudentCount = async (ownerId, errCb = () => { }) => {
  const query = {
    where: {
      owner_id: ownerId,
      grad: {
        [Op.or]:
          [0, null]
      }
    },

  }
  try {
    const response = await StudentRecords.count(query)
    return response
  }
  catch (err) {
    errCb(err.message)
  }
}
const fetchAllowedDomains = async () => {
  const cacheKey = 'allowed_domain_list'
  if (cache.get(cacheKey) !== undefined) {
    // meaning we already have a cache files of the allowed domain list
    const domainList = cache.get(cacheKey)
    return domainList
  } else {
    // get all the necessary allowed domains and cache them
    // first get all custom domains that are verified
    const customDomainQuery = {
      where: {
        status: 'verified'
      },
      attributes: ['domain_name', 'id', 'owner_id']
    }
    const SettingsQuery = {
      where: {
        active: 1
      },
      attributes: ['system_domain', 'id', 'owner_id']
    }
    const customDomain = await custom_domains.findAll(customDomainQuery)
    const systemDomains = await Settings.findAll(SettingsQuery)
    const cd = customDomain.map(item => {
      return {
        id: item.id,
        name: item.domain_name,
        type: "custom_domain",
        owner_id: item.owner_id
      }
    })
    const sd = systemDomains.map(item => {
      return {
        id: item.id,
        name: item.system_domain,
        type: 'system_domain',
        owner_id: item.owner_id
      }
    })
    const envDomains = process.env.ALLOWED_DOMAIN_URLS ? process.env.ALLOWED_DOMAIN_URLS.split(',') : [];
    const mergedArr = [
      ...cd,
      ...sd,
      ...envDomains.map(url => ({ id: 0, name: url.trim(), type: 'server_domain' }))
    ].filter(domain => domain.name);
    cache.set(cacheKey, mergedArr)
    return mergedArr
  }
}
async function parseAIFiles(files) {
  const contentList = [];
  if (Array.isArray(files) && files.length) {
    for (const file of files) {
      if (file.mimetype.startsWith('image/')) {
        const base64 = file.buffer.toString('base64');
        contentList.push({
          type: 'image_url',
          image_url: {
            url: `data:${file.mimetype};base64,${base64}`
          }
        });
      } else if (file.mimetype === 'application/pdf') {
        const pdfData = await pdfParse(file.buffer);
        contentList.push({ type: 'text', text: pdfData.text });
      } else if (
        file.mimetype ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        const result = await mammoth.extractRawText({ buffer: file.buffer });
        contentList.push({ type: 'text', text: result.value });
      } else if (file.mimetype === 'text/csv' || file.mimetype === 'application/vnd.ms-excel') {
        const csvStr = file.buffer.toString('utf-8');
        const json = await csvtojson({ output: 'csv' }).fromString(csvStr);
        const asText = json.map(row => row.join(', ')).join('\n');
        contentList.push({ type: 'text', text: asText });
      } else if (
        file.mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      ) {
        const wb = XLSX.read(file.buffer, { type: 'buffer' });
        const textParts = [];
        for (const sheetName of wb.SheetNames) {
          const sheet = wb.Sheets[sheetName];
          const csv = XLSX.utils.sheet_to_csv(sheet);
          textParts.push(`[Sheet: ${sheetName}]\n${csv}`);
        }
        contentList.push({ type: 'text', text: textParts.join('\n\n') });
      } else {
        contentList.push({
          type: 'text',
          text: `Unsupported file type: ${file.originalname}`
        });
      }
    }
  }
  return contentList
}
async function getSchoolIdsByUser(user) {
    const role = user.user_type?.toLowerCase();
    let schoolIds = [];
    switch (role) {
        case 'parent': {
            const records = await StudentRecords.findAll({
              where: { my_parent_id: user.id },
              attributes: ['school_id'],
              raw: true
            });
            schoolIds = records.map(r => r.school_id);
            break;
        }
        case 'teacher': {
          const classTeacherRecords = await sections.findAll({
            where: { teacher_id: user.id },
            attributes: ['school_id'],
            raw: true
          });

          const subjectTeacherRecords = await section_has_subjects.findAll({
            where: { teacher_id: user.id },
            include: [{ 
              model: sections, 
              attributes: ['school_id'],
              required: true // Ensures we only get subjects with a valid section
            }],
            raw: true 
          });

          const uniqueSchoolIds = new Set();

          // 1. Direct access as before
          classTeacherRecords.forEach(r => {
            if (r.school_id) uniqueSchoolIds.add(r.school_id);
          });

          // 2. Access the flattened join key
          // When raw: true, Sequelize names the key 'ModelName.columnName'
          subjectTeacherRecords.forEach(r => {
            const sId = r['section.school_id']; 
            if (sId) uniqueSchoolIds.add(sId);
          });

          schoolIds = Array.from(uniqueSchoolIds);
          break;
        }

        case 'admin':
        case 'super_admin': {
            const adminRecords = await schools.findAll({
              where: { owner_id: user.owner_id },
              attributes: ['id'],
              raw: true
            });
            schoolIds = adminRecords.map(s => s.id);
            break;
        }

        case 'principal': {
            const principalRecords = await school_principal.findAll({
                where: { user_id: user.id },
                attributes: ['school_id'],
                raw: true
            });
            schoolIds = principalRecords.map(p => p.school_id);
            break;
        }

        case 'student': {
          const studentRecords = await StudentRecords.findAll({
            where: { user_id: user.id },
            attributes: ['school_id'],
            raw: true
          });
          schoolIds = studentRecords.map(s => s.school_id);
          break;
        }

        default:{
            const schoolRecords = await schools.findAll({
                where: { owner_id: user.owner_id },
                attributes: ['id'],
                raw: true
            });
            schoolIds = schoolRecords.map(s => s.id);
            break;
        }
          
    }

    // Remove duplicates
    return [...new Set(schoolIds)];
}
function subscriptionIsActive(sub){
  const now = new Date()
  if(!sub || sub === undefined || sub === null) return false;
  if(sub && sub.status === 'paid' && new Date(sub.expiry_date) >= now )return true;
  return false;
}
function subscriptionExpiryWithGrace(sub, graceDays = 14) {
  if (!sub) return { valid: false, reason: 'no_subscription' };
  if (sub.status !== 'paid') return { valid: false, reason: sub.status };
  const now = new Date();
  const expiryDate = new Date(sub.expiry_date);
  if (now <= expiryDate) return { valid: true, inGrace: false };
  const graceEnd = new Date(expiryDate);
  graceEnd.setDate(graceEnd.getDate() + graceDays);
  if (now <= graceEnd) return { valid: true, inGrace: true };
  return { valid: false, reason: 'expired' };
}
async function addActivity({user,is_system,action,entity,entity_id,description,metadata,ip_address}) {
  try {
    if (user && activityLog) {
      await activityLog.create({
        user_id: user.id,
        owner_id:user.owner_id,
        branch_id:user.branch_id,
        action: action,
        is_system,
        entity,
        entity_id,
        description,
        metadata,
        ip_address
      })
    }
  } catch (err) {
    // console.log(err)
  }
}
async function countSchoolDays(markingPeriodId) {
    if (!markingPeriodId) return 0;
    const period = await marking_periods.findByPk(parseInt(markingPeriodId));
    if (!period || !period.start_date || !period.end_date) return 0;

    const start = dayjs(period.start_date);
    const end = dayjs(period.end_date);
    let schoolDays = 0;

    let current = start;
    while (current.isBefore(end) || current.isSame(end, 'day')) {
        const dow = current.day();
        if (dow !== 0 && dow !== 6) schoolDays++;
        current = current.add(1, 'day');
    }

    let acadYear = null;
    if (period.acad_year_id) {
        acadYear = await academic_calendar.findByPk(period.acad_year_id);
    }
    const startYear = acadYear ? dayjs(acadYear.start_date).format('YYYY') : dayjs(start).format('YYYY');
    const endYear = acadYear ? dayjs(acadYear.end_date).format('YYYY') : dayjs(end).format('YYYY');

    const school = period.school_id ? await schools.findByPk(period.school_id) : null;
    const countryName = school?.nationality || '';

    const holidays = await events.findAll({
        where: {
            [Op.or]: [
                { school_id: 0, owner_id: period.owner_id },
                { school_id: period.school_id },
                { owner_id: 0, school_id: 0, country_name: countryName }
            ],
            type: { [Op.or]: ['ph', 'v'] },
            active: true
        }
    });

    const holidayDates = new Set();
    for (const item of holidays) {
        const formattedStartDate = dayjs.utc(item.start_date).format('MM/DD');
        const formattedEndDate = dayjs.utc(item.end_date).format('MM/DD');

        for (const year of [startYear, endYear]) {
            let hStart = dayjs.utc(`${year}-${formattedStartDate}`, 'YYYY-MM/DD');
            let hEnd = dayjs.utc(`${year}-${formattedEndDate}`, 'YYYY-MM/DD');

            if (hStart.isAfter(dayjs.utc(period.end_date)) || hEnd.isBefore(dayjs.utc(period.start_date))) continue;

            const daysDiff = hEnd.diff(hStart, 'day');
            for (let i = 0; i <= daysDiff; i++) {
                holidayDates.add(hStart.add(i, 'day').format('YYYY-MM-DD'));
            }
        }
    }

    let hd = start;
    while (hd.isBefore(end) || hd.isSame(end, 'day')) {
        const dow = hd.day();
        if (dow !== 0 && dow !== 6 && holidayDates.has(hd.format('YYYY-MM-DD'))) {
            schoolDays--;
        }
        hd = hd.add(1, 'day');
    }

    return Math.max(0, schoolDays);
}

async function resolvePassMark({ examId, termId }) {
    const { exams, marking_periods, mark_preferences } = require('../models');
    let pass_mark = 50;

    if (examId) {
        const exam = await exams.findByPk(parseInt(examId), {
            include: [{ model: marking_periods, as: 'marking_period', include: [{ model: mark_preferences, as: 'mark_preference' }] }]
        });
        if (exam) {
            let config = exam.config;
            if (typeof config === 'string') {
                try { config = JSON.parse(config); } catch (e) { config = {}; }
            }
            if (config?.pass_mark) {
                pass_mark = parseFloat(config.pass_mark);
            }
            if (pass_mark === 50 && exam.marking_period?.mark_preference?.pass_mark) {
                pass_mark = parseFloat(exam.marking_period.mark_preference.pass_mark);
            }
        }
    } else if (termId) {
        const mp = await marking_periods.findByPk(parseInt(termId), {
            include: [{ model: mark_preferences, as: 'mark_preference' }]
        });
        if (mp?.mark_preference?.pass_mark) {
            pass_mark = parseFloat(mp.mark_preference.pass_mark);
        }
    }

    return pass_mark;
}

async function resolveSchoolGrades({ schoolId, examId }) {
    const { Grade, exams } = require('../models');
    if (!schoolId) return [];

    const allGrades = await Grade.findAll({
        where: { school_id: parseInt(schoolId) },
        order: [['mark_from', 'DESC']]
    });

    if (allGrades.length === 0) return [];

    let grade_collection_id = null;
    if (examId) {
        const exam = await exams.findByPk(parseInt(examId), { attributes: ['config'] });
        if (exam) {
            let config = exam.config;
            if (typeof config === 'string') {
                try { config = JSON.parse(config); } catch (e) { config = {}; }
            }
            if (config?.grade_collection_id) {
                grade_collection_id = config.grade_collection_id;
            }
        }
    }

    if (grade_collection_id) {
        const filtered = allGrades.filter(g => g.collection_id === grade_collection_id);
        if (filtered.length > 0) return filtered;
    }

    return allGrades.filter(g => !g.collection_id || g.collection_id === 0);
}

module.exports = {addActivity, subscriptionIsActive, subscriptionExpiryWithGrace, getSchoolIdsByUser, parseAIFiles, getOwnerSettings, generateToken, encodeStr, decodeStr, filterUsersBySchoolId, getSubscriptionData, activeStudentCount, fetchAllowedDomains, countSchoolDays, resolvePassMark, resolveSchoolGrades };