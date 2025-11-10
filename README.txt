
Student Result Portal — with Faculty–Student Chat (Firebase RTDB)

How to run (no build needed):
1) Open faculty_login.html in your browser.
   - Login with: username = faculty, password = 12345
   - Use the dashboard to add/update students.
   - At the bottom, enter a roll number and click "Open Chat" to talk to that student.
2) Open student_login.html in another tab (or another browser).
   - Enter the roll number you added to view results.
   - Click "Chat with Faculty" to chat.

Firebase setup:
- Uses Realtime Database at: https://student-portal-89dc3-default-rtdb.firebaseio.com
- Messages are stored under /chats/{roll}/
- If chats do not appear, check Firebase -> Realtime Database -> Rules. For quick testing you can use:
      {
        "rules": {
          ".read": true,
          ".write": true
        }
      }
  (For production, restrict rules to authenticated users and per-roll access.)

Notes:
- This project uses Firebase Compat CDN (no bundlers required).
- All previous features are intact. Chat buttons/links are added on student_result and faculty_dashboard pages.
