// const users = [
//   {
//     id: "emp-101",
//     name: "Asha Verma",
//     username: "asha",
//     password: "123456"
//   },
//   {
//     id: "emp-102",
//     name: "Ravi Kumar",
//     username: "ravi",
//     password: "123456"
//   }
// ];

// const attendanceStore = new Map([
//   [
//     "emp-101",
//     [
//       { date: "2026-02-16", status: "PRESENT" },
//       { date: "2026-02-17", status: "PRESENT" },
//       { date: "2026-02-18", status: "ABSENT" },
//       { date: "2026-02-19", status: "PRESENT" },
//       { date: "2026-02-20", status: "PRESENT" }
//     ]
//   ],
//   [
//     "emp-102",
//     [
//       { date: "2026-02-16", status: "ABSENT" },
//       { date: "2026-02-17", status: "PRESENT" },
//       { date: "2026-02-18", status: "PRESENT" },
//       { date: "2026-02-19", status: "PRESENT" },
//       { date: "2026-02-20", status: "ABSENT" }
//     ]
//   ]
// ]);

// function sanitizeUser(user) {
//   return {
//     id: user.id,
//     name: user.name,
//     username: user.username
//   };
// }

// function findUserByCredentials(username, password) {
//   const user = users.find(
//     (item) => item.username === username && item.password === password
//   );

//   return user || null;
// }

// function getAttendance(userId) {
//   return [...(attendanceStore.get(userId) || [])].sort((a, b) =>
//     a.date.localeCompare(b.date)
//   );
// }

// function upsertAttendance(userId, date, status) {
//   const records = attendanceStore.get(userId) || [];
//   const index = records.findIndex((item) => item.date === date);

//   if (index >= 0) {
//     records[index] = { date, status };
//   } else {
//     records.push({ date, status });
//   }

//   records.sort((a, b) => a.date.localeCompare(b.date));
//   attendanceStore.set(userId, records);

//   return getAttendance(userId);
// }

// function getAttendanceSummary(userId) {
//   const records = getAttendance(userId);
//   const totalWorkingDays = records.length;
//   const presentDays = records.filter((item) => item.status === "PRESENT").length;
//   const percentage =
//     totalWorkingDays === 0
//       ? 0
//       : Number(((presentDays / totalWorkingDays) * 100).toFixed(2));

//   return {
//     totalWorkingDays,
//     presentDays,
//     percentage
//   };
// }

// module.exports = {
//   findUserByCredentials,
//   getAttendance,
//   getAttendanceSummary,
//   sanitizeUser,
//   upsertAttendance
// };


// ===== Users (Login ke liye same rahenge) =====
const users = [
  {
    id: "emp-101",
    name: "Asha Verma",
    username: "asha",
    password: "123456"
  },
  {
    id: "emp-102",
    name: "Ravi Kumar",
    username: "ravi",
    password: "123456"
  }
];

// ===== EMPTY Attendance Store (No Old Data) =====
const attendanceStore = new Map();   // ✅ EMPTY MAP

// ===== Remove password before sending to frontend =====
function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    username: user.username
  };
}

// ===== Login Check =====
function findUserByCredentials(username, password) {
  const user = users.find(
    (item) => item.username === username && item.password === password
  );

  return user || null;
}

// ===== Get Attendance Records =====
function getAttendance(userId) {
  return [...(attendanceStore.get(userId) || [])].sort((a, b) =>
    a.date.localeCompare(b.date)
  );
}

// ===== Insert or Update Attendance =====
function upsertAttendance(userId, date, status) {
  const records = attendanceStore.get(userId) || [];
  const index = records.findIndex((item) => item.date === date);

  if (index >= 0) {
    records[index] = { date, status };
  } else {
    records.push({ date, status });
  }

  records.sort((a, b) => a.date.localeCompare(b.date));
  attendanceStore.set(userId, records);

  return getAttendance(userId);
}

// ===== Attendance Summary Calculation =====
function getAttendanceSummary(userId) {
  const records = getAttendance(userId);
  const totalWorkingDays = records.length;
  const presentDays = records.filter(
    (item) => item.status === "PRESENT"
  ).length;

  const percentage =
    totalWorkingDays === 0
      ? 0
      : Number(((presentDays / totalWorkingDays) * 100).toFixed(2));

  return {
    totalWorkingDays,
    presentDays,
    percentage
  };
}

module.exports = {
  findUserByCredentials,
  getAttendance,
  getAttendanceSummary,
  sanitizeUser,
  upsertAttendance
};