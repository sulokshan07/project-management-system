const db = require('../config/db');

exports.getDashboardStats = async (req, res) => {
    const userId = req.user.id;
    try {
        // Projects stats
        const [projects] = await db.query('SELECT p.status, COUNT(*) as count FROM projects p JOIN project_members pm ON p.id = pm.project_id WHERE pm.user_id = ? GROUP BY p.status', [userId]);
        
        // Tasks stats
        const [tasks] = await db.query('SELECT status, COUNT(*) as count FROM tasks WHERE assigned_to = ? GROUP BY status', [userId]);

        // Recent Tasks
        const [recentTasks] = await db.query(`
            SELECT t.id, t.title, t.status, t.priority, p.name as project_name 
            FROM tasks t 
            JOIN projects p ON t.project_id = p.id
            WHERE t.assigned_to = ?
            ORDER BY t.created_at DESC LIMIT 5
        `, [userId]);

        res.json({ projects, tasks, recentTasks });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};
