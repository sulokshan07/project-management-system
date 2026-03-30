const db = require('../config/db');

exports.createTask = async (req, res) => {
    const { project_id, title, description, assigned_to, priority, status, deadline } = req.body;
    try {
        // Must be member to create tasks
        const [membership] = await db.query('SELECT role FROM project_members WHERE project_id = ? AND user_id = ?', [project_id, req.user.id]);
        if (membership.length === 0) return res.status(403).json({ error: 'You are not a member of this project' });

        const [result] = await db.query(
            'INSERT INTO tasks (project_id, title, description, assigned_to, priority, status, deadline) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [project_id, title, description, assigned_to || null, priority || 'Medium', status || 'Pending', deadline || null]
        );
        res.status(201).json({ message: 'Task created successfully', taskId: result.insertId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getTasks = async (req, res) => {
    const { project_id } = req.query;
    if (!project_id) return res.status(400).json({ error: 'project_id is required' });

    try {
        // Check membership
        const [membership] = await db.query('SELECT role FROM project_members WHERE project_id = ? AND user_id = ?', [project_id, req.user.id]);
        if (membership.length === 0) return res.status(403).json({ error: 'You are not a member of this project' });

        const [tasks] = await db.query('SELECT t.*, u.username as assignee_name FROM tasks t LEFT JOIN users u ON t.assigned_to = u.id WHERE t.project_id = ? ORDER BY t.created_at DESC', [project_id]);
        res.json(tasks);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.updateTask = async (req, res) => {
    const { id } = req.params;
    const { title, description, assigned_to, priority, status, deadline } = req.body;
    try {
        const [task] = await db.query('SELECT project_id FROM tasks WHERE id = ?', [id]);
        if (task.length === 0) return res.status(404).json({ error: 'Task not found' });
        
        const projectId = task[0].project_id;
        const [membership] = await db.query('SELECT role FROM project_members WHERE project_id = ? AND user_id = ?', [projectId, req.user.id]);
        if (membership.length === 0) return res.status(403).json({ error: 'You are not a member of this project' });

        await db.query(
            'UPDATE tasks SET title = ?, description = ?, assigned_to = ?, priority = ?, status = ?, deadline = ? WHERE id = ?',
            [title, description, assigned_to || null, priority, status, deadline || null, id]
        );
        res.json({ message: 'Task updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.deleteTask = async (req, res) => {
    const { id } = req.params;
    try {
        const [task] = await db.query('SELECT project_id FROM tasks WHERE id = ?', [id]);
        if (task.length === 0) return res.status(404).json({ error: 'Task not found' });
        
        const projectId = task[0].project_id;
        const [membership] = await db.query('SELECT role FROM project_members WHERE project_id = ? AND user_id = ?', [projectId, req.user.id]);
        if (membership.length === 0 || membership[0].role !== 'Manager') {
            return res.status(403).json({ error: 'Only managers can delete tasks' });
        }

        await db.query('DELETE FROM tasks WHERE id = ?', [id]);
        res.json({ message: 'Task deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};
