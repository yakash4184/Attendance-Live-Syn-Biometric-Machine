// // const express = require("express");

// // const router = express.Router();

// // /*
// //   Demo Attendance API
// //   This simulates ESL machine response
// // */

// // router.get("/demo-attendance", (req, res) => {
// //   const demoData = [
// //     {
// //       employeeId: "emp-101",
// //       name: "Asha Verma",
// //       date: "2027-02-21",
// //       inTime: "09:05:00",
// //       outTime: "17:10:00",
// //       status: "PRESENT"
// //     },
// //     {
// //       employeeId: "emp-102",
// //       name: "Ravi Kumar",
// //       date: "2027-02-21",
// //       inTime: null,
// //       outTime: null,
// //       status: "ABSENT"
// //     }
// //   ];

// //   res.json({
// //     success: true,
// //     source: "Demo API",
// //     totalRecords: demoData.length,
// //     data: demoData,
// //     generatedAt: new Date().toISOString()
// //   });
// // });

// // module.exports = router;

// const express = require("express");

// const router = express.Router();

// /*
//   Demo Attendance API
//   Same structure as real /api/attendance
// */

// router.get("/demo-attendance", (req, res) => {
//   const records = [
//     {
//       date: "2027-02-21",
//       status: "PRESENT"
//     },
//     {
//       date: "2027-02-22",
//       status: "ABSENT"
//     }
//   ];

//   // Calculate summary
//   const totalWorkingDays = records.length;
//   const presentDays = records.filter(
//     (item) => item.status === "PRESENT"
//   ).length;

//   const percentage =
//     totalWorkingDays === 0
//       ? 0
//       : Number(((presentDays / totalWorkingDays) * 100).toFixed(2));

//   res.json({
//     records,
//     summary: {
//       totalWorkingDays,
//       presentDays,
//       percentage
//     },
//     updatedAt: new Date().toISOString()
//   });
// });

// module.exports = router;

const express = require("express");

// ✅ Import functions from data.js
const {
  upsertAttendance,
  getAttendance,
  getAttendanceSummary
} = require("./data");

const router = express.Router();

/*
  Demo Attendance API
  This simulates ESL machine inserting live data
*/

router.get("/demo-attendance/:userId", (req, res) => {
  const { userId } = req.params;

  // 🔥 Demo records (Machine se aane wala data simulate kar rahe hain)
  const demoRecords = [
    { date: "2027-02-21", status: "PRESENT" },
    { date: "2027-02-22", status: "ABSENT" },
    { date: "2027-02-23", status: "PRESENT" }
  ];

  // ✅ Insert records into attendanceStore
  demoRecords.forEach((record) => {
    upsertAttendance(userId, record.date, record.status);
  });

  // ✅ Get updated data from store
  const records = getAttendance(userId);
  const summary = getAttendanceSummary(userId);

  res.json({
    records,
    summary,
    updatedAt: new Date().toISOString()
  });
});

module.exports = router;