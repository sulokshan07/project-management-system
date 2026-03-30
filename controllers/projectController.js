const db = require('../config/db');

exports.createProject = async (req, res) => {
    const { name, description } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO projects (name, description, created_by) VALUES (?, ?, ?)',
            [name, description, req.user.id]
        );
        
        // Add creator as Manager automatically
        await db.query(
            'INSERT INTO project_members (project_id, user_id, role) VALUES (?, ?, ?)',
            [result.insertId, req.user.id, 'Manager']
        );

        res.status(201).json({ message: 'Project created successfully', projectId: result.insertId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getProjects = async (req, res) => {
    try {
        const query = `
            SELECT p.*, COUNT(t.id) as task_count, SUM(CASE WHEN t.status = 'Completed' THEN 1 ELSE 0 END) as completed_tasks
            FROM projects p
            JOIN project_members pm ON p.id = pm.project_id
            LEFT JOIN tasks t ON p.id = t.project_id
            WHERE pm.user_id = ?
            GROUP BY p.id
        `;
        const [projects] = await db.query(query, [req.user.id]);
        res.json(projects);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.getProjectById = async (req, res) => {
    try {
        const { id } = req.params;
        const [project] = await db.query(
            'SELECT p.* FROM projects p JOIN project_members pm ON p.id = pm.project_id WHERE p.id = ? AND pm.user_id = ?',
            [id, req.user.id]
        );
        
        if (project.length === 0) return res.status(404).json({ error: 'Project not found or unauthorized' });

        const [members] = await db.query(
            'SELECT u.id, u.username, pm.role FROM project_members pm JOIN users u ON pm.user_id = u.id WHERE pm.project_id = ?',
            [id]
        );

        res.json({ ...project[0], members });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.updateProject = async (req, res) => {
    const { id } = req.params;
    const { name, description, status } = req.body;
    try {
        // Only managers should be able to update, but we'll assume basic access for now and check member
        const [membership] = await db.query('SELECT role FROM project_members WHERE project_id = ? AND user_id = ?', [id, req.user.id]);
        if (membership.length === 0 || membership[0].role !== 'Manager') {
            return res.status(403).json({ error: 'Only managers can update this project' });
        }

        await db.query(
            'UPDATE projects SET name = ?, description = ?, status = ? WHERE id = ?',
            [name, description, status, id]
        );
        res.json({ message: 'Project updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.deleteProject = async (req, res) => {
    const { id } = req.params;
    try {
        const [membership] = await db.query('SELECT role FROM project_members WHERE project_id = ? AND user_id = ?', [id, req.user.id]);
        if (membership.length === 0 || membership[0].role !== 'Manager') {
            return res.status(403).json({ error: 'Only managers can delete this project' });
        }

        await db.query('DELETE FROM projects WHERE id = ?', [id]);
        res.json({ message: 'Project deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};

exports.addMember = async (req, res) => {
    const { id } = req.params;
    const { user_id, role } = req.body;
    try {
        const [membership] = await db.query('SELECT role FROM project_members WHERE project_id = ? AND user_id = ?', [id, req.user.id]);
        if (membership.length === 0 || membership[0].role !== 'Manager') {
            return res.status(403).json({ error: 'Only managers can add members' });
        }

        await db.query('INSERT IGNORE INTO project_members (project_id, user_id, role) VALUES (?, ?, ?)', [id, user_id, role || 'Member']);
        res.json({ message: 'Member added successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
};
