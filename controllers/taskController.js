const { MongoClient, ObjectId } = require("mongodb");

const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri);

// GET ALL TASKS
let getTasks = async (req, res, next) => {
    try {
        await client.connect();

        const db = client.db("taskdb");
        const tasks = db.collection("tasks");

        let priority = req.query.priority;
        let status = req.query.status;
        let search = req.query.search;

        // Multiple filters
        let filter = {};

        if (priority) {
            filter.priority = priority;
        }

        if (status) {
            filter.status = status;
        }

        if (search) {
            filter.title = {
                $regex: search,
                $options: "i"
            };
        }

        let tasklist = await tasks.find(filter).toArray();

        res.json(tasklist);

    } catch (err) {
        next(err);
    }
};


// GET TASK BY ID
let getTaskById = async (req, res, next) => {
    try {
        await client.connect();

        let id = req.params.id;

        if (!ObjectId.isValid(id)) {
            let err = new Error("Invalid Task ID");
            err.statusCode = 400;
            throw err;
        }

        const db = client.db("taskdb");
        const tasks = db.collection("tasks");

        let task = await tasks.findOne({
            _id: new ObjectId(id)
        });

        if (!task) {
            let err = new Error("Task not found");
            err.statusCode = 404;
            throw err;
        }

        res.json(task);

    } catch (err) {
        next(err);
    }
};


// CREATE TASK
let createTask = async (req, res, next) => {
    try {
        await client.connect();

        validateRequired(req.body.title, "title");
        validateRequired(req.body.priority, "priority");
        validateRequired(req.body.status, "status");
        validateRequired(req.body.description, "description");
        validateRequired(req.body.dueDate, "dueDate");

        validatePriority(req.body.priority);
        validateStatus(req.body.status);

        const db = client.db("taskdb");
        const tasks = db.collection("tasks");

        let result = await tasks.insertOne(req.body);

        res.status(201).json({
            message: "Task created successfully",
            data: result
        });

    } catch (err) {
        next(err);
    }
};


// UPDATE TASK (PATCH)
let updateTask = async (req, res, next) => {
    try {
        await client.connect();

        let id = req.params.id;

        if (!ObjectId.isValid(id)) {
            let err = new Error("Invalid Task ID");
            err.statusCode = 400;
            throw err;
        }

        const db = client.db("taskdb");
        const tasks = db.collection("tasks");

        let updateData = {};

        let fields = [
            "title",
            "priority",
            "status",
            "description",
            "dueDate"
        ];

        fields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        if (Object.keys(updateData).length === 0) {
            let err = new Error("No data provided to update");
            err.statusCode = 400;
            throw err;
        }

        if (updateData.title !== undefined) {
            validateRequired(updateData.title, "title");
        }

        if (updateData.description !== undefined) {
            validateRequired(updateData.description, "description");
        }

        if (updateData.priority !== undefined) {
            validatePriority(updateData.priority);
        }

        if (updateData.status !== undefined) {
            validateStatus(updateData.status);
        }

        if (updateData.dueDate !== undefined) {
            validateRequired(updateData.dueDate, "dueDate");
        }

        let result = await tasks.updateOne(
            { _id: new ObjectId(id) },
            { $set: updateData }
        );

        if (result.matchedCount === 0) {
            let err = new Error("Task not found");
            err.statusCode = 404;
            throw err;
        }

        res.json({
            message: "Task updated successfully",
            data: result
        });

    } catch (err) {
        next(err);
    }
};


// DELETE TASK
let deleteTask = async (req, res, next) => {
    try {
        await client.connect();

        let id = req.params.id;

        if (!ObjectId.isValid(id)) {
            let err = new Error("Invalid Task ID");
            err.statusCode = 400;
            throw err;
        }

        const db = client.db("taskdb");
        const tasks = db.collection("tasks");

        let result = await tasks.deleteOne({
            _id: new ObjectId(id)
        });

        if (result.deletedCount === 0) {
            let err = new Error("Task not found");
            err.statusCode = 404;
            throw err;
        }

        res.json({
            message: "Task deleted successfully",
            data: result
        });

    } catch (err) {
        next(err);
    }
};


// VALIDATION FUNCTIONS

let validateRequired = (str, key) => {
    if (typeof str !== "string" || str.trim().length === 0) {
        let err = new Error(`${key} is required`);
        err.statusCode = 400;
        throw err;
    }
};


let validatePriority = (str) => {
    let arr = ["low", "medium", "high"];

    if (!arr.includes(str)) {
        let err = new Error(`Priority should be one of ${arr}`);
        err.statusCode = 400;
        throw err;
    }
};


let validateStatus = (str) => {
    let arr = ["pending", "progress", "completed"];

    if (!arr.includes(str)) {
        let err = new Error(`Status should be one of ${arr}`);
        err.statusCode = 400;
        throw err;
    }
};


// EXPORT FUNCTIONS

module.exports = {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};