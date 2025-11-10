// Faculty Login
function facultyLogin() {
  const user = document.getElementById("facultyUser").value.trim();
  const pass = document.getElementById("facultyPass").value.trim();
  if (user === "faculty" && pass === "12345") {
    localStorage.setItem("facultyLogin", "true");
    window.location.href = "faculty_dashboard.html";
  } else {
    document.getElementById("loginMsg").innerText = "❌ Invalid credentials!";
  }
}

// Logout Faculty
function logoutFaculty() {
  localStorage.removeItem("facultyLogin");
  window.location.href = "faculty_login.html";
}

// Subjects list (includes labs)
const subjects = ["DAA","WT","CN","AI","SE","SE_LAB","CN_LAB","WT_LAB","AI_LAB"];

// Add student with UT(10), Internal(30), External(60)
function addStudent() {
  const name = document.getElementById("name").value.trim();
  const roll = document.getElementById("roll").value.trim();
  const year = document.getElementById("year").value.trim();
  const attendance = Number(document.getElementById("attendance").value) || 0;

  let marks = {};
  let totalMarks = 0;
  let backlogCount = 0;

  subjects.forEach(sub => {
    // IDs use underscores for labs, as defined in HTML
    const ut = Number(document.getElementById(sub + '_UT').value) || 0;
    const internal = Number(document.getElementById(sub + '_Int').value) || 0;
    const ext = Number(document.getElementById(sub + '_Ext').value) || 0;
    const subjectTotal = ut + internal + ext;
    marks[sub] = { ut, internal, ext, total: subjectTotal };
    totalMarks += subjectTotal;
    if (subjectTotal < 35) backlogCount++;
  });

  const possibleTotal = subjects.length * 100;
  const percentage = (totalMarks / possibleTotal) * 100;
  let grade =
    percentage >= 85 ? "A+" :
    percentage >= 70 ? "A" :
    percentage >= 55 ? "B" :
    percentage >= 35 ? "C" : "F";

  const student = { name, roll, year, attendance, marks, totalMarks, percentage, grade, backlogCount };

  let allStudents = JSON.parse(localStorage.getItem("students")) || [];
  const existingIndex = allStudents.findIndex(s => s.roll === roll);
  if (existingIndex >= 0) {
    allStudents[existingIndex] = student; // update existing
  } else {
    allStudents.push(student);
  }
  localStorage.setItem("students", JSON.stringify(allStudents));

  document.getElementById("msg").innerText = "✅ Student added/updated successfully!";
  document.getElementById("studentForm").reset();
}

// Student Login
function studentLogin() {
  const roll = document.getElementById("studentRoll").value.trim();
  const allStudents = JSON.parse(localStorage.getItem("students")) || [];
  const student = allStudents.find(s => s.roll === roll);
  if (student) {
    localStorage.setItem("currentStudent", JSON.stringify(student));
    window.location.href = "student_result.html";
  } else {
    document.getElementById("studentMsg").innerText = "❌ Student not found!";
  }
}

// Display student result on student_result.html
window.addEventListener('load', () => {
  const page = window.location.pathname.split('/').pop();
  if (page === 'student_result.html') {
    const data = localStorage.getItem('currentStudent');
    const display = document.getElementById('resultDisplay');
    if (!data) {
      display.innerHTML = '<p>❌ No student data found! Please login again.</p>';
      return;
    }
    const student = JSON.parse(data);
    let rows = '';
    subjects.forEach(sub => {
      const m = student.marks[sub] || {ut:0, internal:0, ext:0, total:0};
      const color = m.total < 35 ? "style='background:#ffcccc;'" : '';
      rows += `<tr ${color}><td>${sub}</td><td>${m.ut}</td><td>${m.internal}</td><td>${m.ext}</td><td>${m.total}</td></tr>`;
    });
    display.innerHTML = `
      <h2>${student.name} (${student.roll})</h2>
      <p><b>Year:</b> ${student.year}</p>
      <p><b>Attendance:</b> ${student.attendance}%</p>
      <div class="table-wrap"><table>
        <tr><th>Subject</th><th>UT (10)</th><th>Internal (30)</th><th>External (60)</th><th>Total</th></tr>
        ${rows}
      </table></div>
      <h3>Total Marks: ${student.totalMarks}/${subjects.length * 100}</h3>
      <h3>Percentage: ${student.percentage.toFixed(2)}%</h3>
      <h3>Grade: ${student.grade}</h3>
      <h3 style="color:${student.backlogCount > 0 ? 'red' : 'lime'}">Backlogs: ${student.backlogCount}</h3>
    `;
  }
});

function logoutStudent() {
  localStorage.removeItem('currentStudent');
  window.location.href = 'student_login.html';
}


// === Firebase Init (Compat) ===
// === Firebase Init (Compat) ===
if (typeof firebase !== 'undefined' && !firebase.apps.length) {
  firebase.initializeApp({
    apiKey: "AIzaSyC71zybGQBPLZ4aSdnDl1ZJ3mqxi8_Ffgc",
    authDomain: "student-portal-62443.firebaseapp.com",
    projectId: "student-portal-62443",
    storageBucket: "student-portal-62443.firebasestorage.app",
    messagingSenderId: "804000505189",
    appId: "1:804000505189:web:f8b059c5db4a8a098d558c",
    measurementId: "G-NZVSEPEMML",
    databaseURL: "https://student-portal-62443-default-rtdb.firebaseio.com/"
  });
}

const db = (typeof firebase !== 'undefined') ? firebase.database() : null;



// === Chat Feature ===
// Messages are stored at: /chats/{roll}/{messageId} -> { sender: 'student'|'faculty', text, ts, name }
function getQueryParam(key) {
  const url = new URL(window.location.href);
  return url.searchParams.get(key);
}

// Student: open chat
function openStudentChat() {
  const studentData = localStorage.getItem('currentStudent');
  if (!studentData) {
    alert('Please login as a student first.');
    window.location.href = 'student_login.html';
    return;
  }
  window.location.href = 'student_chat.html';
}

// Faculty: open chat for a roll
function openFacultyChatForRoll() {
  const rollInput = document.getElementById('chatRoll');
  const roll = rollInput ? rollInput.value.trim() : '';
  if (!roll) {
    alert('Enter a Roll Number to open chat.');
    return;
  }
  window.location.href = 'faculty_chat.html?roll=' + encodeURIComponent(roll);
}

// Render a message bubble
function renderMessage(container, msg) {
  const wrap = document.createElement('div');
  wrap.className = 'msg ' + (msg.sender === 'faculty' ? 'right' : 'left');
  const meta = document.createElement('div');
  meta.className = 'meta';
  const dt = new Date(msg.ts || Date.now());
  meta.textContent = (msg.name || msg.sender) + ' • ' + dt.toLocaleString();
  const txt = document.createElement('div');
  txt.className = 'bubble';
  txt.textContent = msg.text || '';
  wrap.appendChild(meta);
  wrap.appendChild(txt);
  container.appendChild(wrap);
  container.scrollTop = container.scrollHeight;
}

// Subscribe to a chat path and render messages
function subscribeChat(roll, containerId) {
  if (!db) return;
  const ref = db.ref('chats/' + roll);
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  ref.off();
  ref.orderByChild('ts').on('child_added', snap => {
    const msg = snap.val();
    renderMessage(container, msg);
  });
}

// Send a message
function sendMessage(roll, sender, name, inputId) {
  if (!db) return;
  const input = document.getElementById(inputId);
  const text = (input.value || '').trim();
  if (!text) return;
  const ref = db.ref('chats/' + roll).push();
  ref.set({
    sender,
    name,
    text,
    ts: Date.now()
  });
  input.value = '';
}

// Page bootstraps
window.addEventListener('load', () => {
  const page = window.location.pathname.split('/').pop();

  // Student chat page
  if (page === 'student_chat.html') {
    const studentRaw = localStorage.getItem('currentStudent');
    if (!studentRaw) {
      document.getElementById('scWrap').innerHTML = '<p>Please login again.</p>';
      return;
    }
    const student = JSON.parse(studentRaw);
    document.getElementById('scTitle').textContent = `Chat: ${student.name} (${student.roll}) ↔ Faculty`;
    subscribeChat(student.roll, 'scMessages');
    document.getElementById('scSend').addEventListener('click', () => {
      sendMessage(student.roll, 'student', student.name, 'scInput');
    });
  }

  // Faculty chat page
  if (page === 'faculty_chat.html') {
    const roll = getQueryParam('roll');
    if (!roll) {
      document.getElementById('fcWrap').innerHTML = '<p>Open this page with ?roll=ROLL_NUMBER or use the dashboard form.</p>';
      return;
    }
    document.getElementById('fcTitle').textContent = 'Chat with ' + roll;
    subscribeChat(roll, 'fcMessages');
    document.getElementById('fcSend').addEventListener('click', () => {
      sendMessage(roll, 'faculty', 'Faculty', 'fcInput');
    });
  }
});
