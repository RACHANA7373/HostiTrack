const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./db'); // This pulls the connection from your db.js

const app = express();

const multer = require('multer');

const path = require('path');

app.use(cors({
    origin: 'http://localhost:5173', // Your React URL
    methods: ['GET', 'POST', 'PATCH',"PUT"],
    credentials: true
})); // Allows React to talk to this server
app.use(express.json()); // Allows the server to read JSON data
/*
// 1. Test Route: Open http://localhost:5000 in your browser to see this
app.get('/', (req, res) => {
    res.send("Hostel Management Server is Running!");
});

// 2. Database Connection Test
// We run a simple query to see if the bridge to MySQL is open
app.get('/test-db', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT 1 + 1 AS result");
        res.json({ message: "Database Connected!", data: rows });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});*/

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is breathing on port ${PORT}`);
});

//login
app.post('/api/login', async (request, response) => { 
    const { email, password } = request.body;

    try {
        const [users] = await db.query(
            "SELECT * FROM users WHERE email = ? AND password = ?", 
            [email, password]
        );

        if (users.length > 0) {
            const user = users[0];
            // Use 'response' correctly here
            response.json({
                success: true, 
                message: "Login Successful", 
                user: { id: user.id, email: user.email, role: user.role , name: user.name }
            });
        } else {
            response.status(401).json({ success: false, message: "Invalid Credentials" });
        }
    } catch (err) {
        console.error("Caught Error:", err);
        // Fix the typo here from 'respsone' to 'response'
        response.status(500).json({ success: false, message: "Server error" });
    }
});

// Backend: Admin Login Verification
app.post('/api/admin/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [rows] = await db.query(
            "SELECT id, name, role FROM users WHERE email = ? AND password = ?", 
            [email, password]
        );

        if (rows.length > 0) {
            // Return success and user data to be stored in localStorage
            res.json({ 
                success: true, 
                admin: rows[0] 
            });
        } else {
            res.json({ success: false, message: "Invalid credentials" });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: "Database error" });
    }
});







//form submit 
// This line allows React to see the images stored in the uploads folder


app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));


const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads'); 
    },
    filename: (req, file, cb) => {
        // Generates a unique name: 1704812345-myimage.jpg
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({ storage: storage });

// --- THE POST ROUTE ---
// 'image' must match the key name used in React's FormData
// --- THE CORRECTED POST ROUTE ---
app.post('/api/new-request', upload.single('image'), async (req, res) => {
    try {
        const { user_id, room_number, category, description, priority } = req.body;
        
        // Use the filename provided by multer
        const image_path = req.file ? `/uploads/${req.file.filename}` : null;

        // THE FIX: Explicitly naming columns skips 'id' and 'created_at' correctly.
        // This ensures the data goes into the right "drawer."
        const sql = `INSERT INTO complaints 
                     (user_id, room_number, category, description, priority, image_path, status) 
                     VALUES (?, ?, ?, ?, ?, ?, 'Pending')`;

        // 6 Placeholders for the 6 values we are sending. 
        // MySQL will fill 'created_at' and 'id' itself.
        await db.query(sql, [
            user_id, 
            room_number, 
            category, 
            description, 
            priority, 
            image_path
        ]);

        res.status(200).json({ success: true, message: "Request submitted successfully!" });

    } catch (err) {
        // This will print the exact MySQL error in your VS Code terminal
        console.error("DATABASE ERROR DETAILS:", err);
        res.status(500).json({ success: false, error: "Internal Server Error" });
    }
});




//history 
// Get history for a specific student
app.get('/api/my-history/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        // Fetching specific columns for better performance
        const sql = `SELECT id, room_number, category, description, priority, status, image_path, created_at 
                     FROM complaints WHERE user_id = ? ORDER BY created_at DESC`;
        const [rows] = await db.query(sql, [userId]);
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error("Fetch History Error:", err);
        res.status(500).json({ success: false, message: "Database retrieval failed" });
    }
});



// Student Self-Resolution Route
app.patch('/api/resolve-request/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // We only allow resolution if it's currently Pending to prevent bypassing Warden work
        const [result] = await db.query(
            "UPDATE complaints SET status = 'Completed' WHERE id = ? AND status = 'Pending'", 
            [id]
        );

        if (result.affectedRows > 0) {
            res.json({ success: true, message: "Request marked as resolved." });
        } else {
            res.status(400).json({ success: false, message: "Cannot resolve; request may already be in progress." });
        }
    } catch (err) {
        console.error("Self-resolve error:", err);
        res.status(500).json({ success: false, message: "Server error" });
    }
});








//message 
// Get list of active conversations for a student
// 1. Fetch all complaint rooms for a specific user to select from
app.get('/api/chat-rooms/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const sql = `SELECT id, room_number, category, status, created_at 
                     FROM complaints WHERE user_id = ? 
                     ORDER BY created_at DESC`;
        const [rows] = await db.query(sql, [userId]);
        res.json({ success: true, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching chat rooms" });
    }
});

// 2. Fetch the conversation history for a specific complaint
app.get('/api/messages/:complaintId', async (req, res) => {
    try {
        const { complaintId } = req.params;
        const sql = `SELECT m.*, u.name as sender_name 
                     FROM messages m 
                     JOIN users u ON m.sender_id = u.id 
                     WHERE m.complaint_id = ? 
                     ORDER BY m.sent_at ASC`;
        const [rows] = await db.query(sql, [complaintId]);
        res.json({ success: true, data: rows });
    } catch (err) {
        res.status(500).json({ success: false, message: "Error fetching messages" });
    }
});

// 3. Send a new message
app.post('/api/messages', async (req, res) => {
    try {
        const { complaint_id, sender_id, message_text } = req.body;
        const sql = `INSERT INTO messages (complaint_id, sender_id, message_text) VALUES (?, ?, ?)`;
        await db.query(sql, [complaint_id, sender_id, message_text]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: "Failed to send message" });
    }
});


//profile section data fetch or in fro fetchinf
app.get('/api/profile/:userId',async (request,response) => {
    try{
        const {userId} = request.params;
        const sql =  `SELECT name, email, phone_number, department, student_id_no, role 
                     FROM users WHERE id = ?`;
        const [rows] = await db.query(sql,[userId]);

        if(rows.length > 0){
            response.json({success:true,data: rows[0]});
        }
        else{
            response.status(404).json({success: false,message: "Profile Not Found"});
        }
    }catch(error){
        response.status(500).json({success: false,message: "Darabase error"});
    }
});


//

app.get('/api/dashboard-stats/:userId', async (req, res) => {
    try {
        const { userId } = req.params;
        const sql = `
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status IN ('Pending', 'In Consideration') THEN 1 ELSE 0 END) as active,
                SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as resolved,
                SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END) as pending_only
            FROM complaints 
            WHERE user_id = ?`;
        
        const [rows] = await db.query(sql, [userId]);
        
        const timelineSql = `
            SELECT category, status, created_at 
            FROM complaints 
            WHERE user_id = ? 
            ORDER BY created_at DESC LIMIT 3`;
        const [timeline] = await db.query(timelineSql, [userId]);

        res.json({ 
            success: true, 
            stats: rows[0],
            timeline: timeline 
        });
    } catch (err) {
        res.status(500).json({ success: false});
    }
});



//notice
app.get('/api/latest-notice', async (req, res) => {
    try {
        // Fetch the single most recent notice added to the table
        const sql = `SELECT content FROM notices ORDER BY created_at DESC LIMIT 1`;
        const [rows] = await db.query(sql);
        
        if (rows.length > 0) {
            res.json({ success: true, notice: rows[0] });
        } else {
            res.json({ success: true, notice: { content: "No new announcements." } });
        }
    } catch (err) {
        res.status(500).json({ success: false });
    }
});


// 1. Fetch all active complaints for the Warden
app.get('/api/admin/tasks', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT complaints.*, users.name as student_name 
            FROM complaints 
            JOIN users ON complaints.user_id = users.id 
            WHERE status != 'Completed' 
            ORDER BY created_at DESC
        `);
        res.json({ success: true, tasks: rows });
    } catch (err) {
        res.status(500).json({ success: false, message: "Database Error" });
    }
});


app.put('/api/admin/update-task/:id', async (req, res) => {
    const { id } = req.params;
    const { status, assigned_staff } = req.body;
    try {
        await db.query(
            "UPDATE complaints SET status = ?, assigned_staff = ? WHERE id = ?",
            [status, assigned_staff, id]
        );
        res.json({ success: true, message: "Task Updated" });
    } catch (err) {
        res.status(500).json({ success: false });
    }
});



//Admin Archives 
// Fetch only COMPLETED tasks for Historical Archives
app.get('/api/admin/archives', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT complaints.id, 
            users.name AS student_name, complaints.room_number, complaints.category, complaints.status,complaints.created_at,complaints.assigned_staff
            FROM complaints 
            JOIN users ON complaints.user_id = users.id 
            WHERE complaints.status = 'Completed' 
            ORDER BY complaints.created_at DESC;
        `);
        res.json({ success: true, archives: rows });
    } catch (err) {
        res.status(500).json({ success: false, message: "Archive Fetch Error" });
    }
});


//student details(Resident history)

// Fetch ALL registered residents (role: user)
// Fetch Residents based on specific identity columns
app.get('/api/admin/registry', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT student_id_no, name, email, phone_number, department 
            FROM users 
            WHERE role = 'user' 
            ORDER BY name ASC
        `);
        res.json({ success: true, residents: rows });
    } catch (err) {
        res.status(500).json({ success: false, message: "Database Sync Error" });
    }
});



//adminnotice 
// 1. Fetch all notices for the history ledger
app.get('/api/admin/notices', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM notices ORDER BY created_at DESC");
        res.json({ success: true, notices: rows });
    } catch (err) {
        res.status(500).json({ success: false });
    }
});

// 2. Broadcast a new notice
app.post('/api/admin/notices', async (req, res) => {
    const { title, content, priority } = req.body;
    try {
        await db.query(
            "INSERT INTO notices (title, content, priority) VALUES (?, ?, ?)",
            [title, content, priority]
        );
        res.json({ success: true, message: "Notice Live" });
    } catch (err) {
        res.status(500).json({ success: false });
    }
});


//system -settings 
// Get System Settings
app.get('/api/admin/settings', async (req, res) => {
    try {
        const [rows] = await db.query("SELECT * FROM system_settings WHERE id = 1");
        res.json({ success: true, settings: rows[0] });
    } catch (err) { res.status(500).json({ success: false }); }
});

// Change Password Route
app.put('/api/admin/change-password', async (req, res) => {
    const { adminId, currentPassword, newPassword } = req.body;
    try {
        const [user] = await db.query("SELECT password FROM users WHERE id = ?", [adminId]);
        if (user[0].password !== currentPassword) {
            return res.json({ success: false, message: "Incorrect Current Password" });
        }
        await db.query("UPDATE users SET password = ? WHERE id = ?", [newPassword, adminId]);
        res.json({ success: true, message: "Security Credentials Updated" });
    } catch (err) { res.status(500).json({ success: false }); }
});

app.put('/api/admin/settings/update', async (req, res) => {
    const { hostel_name, emergency_contact } = req.body;
    try {
        await db.query(
            "UPDATE system_settings SET hostel_name = ?, emergency_contact = ? WHERE id = 1",
            [hostel_name, emergency_contact]
        );
        res.json({ success: true, message: "Profile Updated" });
    } catch (err) {
        res.status(500).json({ success: false });
    }
});

//get the detials of the system settings 

app.get('/api/admin/settings' ,async (request,response) => {
    try {
        const [rows] = await db.query("SELECT hostel_name,emergence_contact FROM system_settings");

        response.json({success: true, settings: rows[0]});
    }
    catch(err){
        response.status(500).json({success: false});
    }
});


//change the user password
app.put('/api/user/change-password', async (req, res) => {
    console.log(req.body);
    const { userId, currentPassword, newPassword } = req.body;

    try {
        const [rows] = await db.query(
            "SELECT password FROM users WHERE id = ?",
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (String(rows[0].password) !== String(currentPassword)) {
            return res.status(400).json({
                success: false,
                message: "Incorrect Current Password"
            });
        }

        await db.query(
            "UPDATE users SET password = ? WHERE id = ?",
            [newPassword, userId]
        );

        res.json({
            success: true,
            message: "Security Credentials Updated"
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: "Server Error" });
    }
});




//overview
app.get('/api/admin/hub-data', async (req, res) => {
    try {
        // 1. Fetch ALL active tasks for the Pie Chart to ensure it's never blank
        const [allActive] = await db.query("SELECT category FROM complaints WHERE status != 'Completed'");

        // 2. Fetch ONLY overdue tasks for the Table
        const overdueQuery = `
            SELECT id, created_at, priority, assigned_staff, category,
            TIMESTAMPDIFF(MINUTE, created_at, NOW()) AS mins_passed
            FROM complaints
            WHERE status != 'Completed'
            HAVING (priority = 'High' AND mins_passed > 240) 
               OR (priority = 'Medium' AND mins_passed > 1440)
            ORDER BY mins_passed DESC;
        `;
        const [overdueRows] = await db.query(overdueQuery);

        // 3. Efficiency calculation: (Completed / Total) * 100
        const [stats] = await db.query("SELECT COUNT(*) as total, SUM(status='Completed') as done FROM complaints");
        const efficiency = stats[0].total > 0 ? Math.round((stats[0].done / stats[0].total) * 100) : 0;

        const tasks = overdueRows.map(t => {
            const limit = t.priority === 'High' ? 240 : 1440;
            const diff = t.mins_passed - limit;
            return {
                id: t.id,
                createdAt: t.created_at,
                priority: t.priority.toUpperCase(),
                assignedPerson: t.assigned_staff || 'Unassigned',
                delayText: `+${Math.floor(diff/60)}h ${diff%60}m Overdue`
            };
        });

        res.json({ success: true, tasks, chartData: allActive, efficiency });
    } catch (err) {
        res.status(500).json({ success: false });
    }
});