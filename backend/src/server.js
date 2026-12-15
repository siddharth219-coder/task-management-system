const http = require("http");
const { URL } = require("url");
const crypto = require("crypto");

const { readTasks, writeTasks } = require("./utils/fileHandler");
const taskEmitter = require("./events/taskEvents");

const PORT = 3000;

const sendResponse = (res, statusCode, data) => {
    res.writeHead(statusCode, {
        "Content-Type": "application/json"
    });

    res.end(JSON.stringify(data));
};

const getRequestBody = (req) => {
    return new Promise((resolve, reject) => {
        let body = "";

        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", () => {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch (error) {
                reject(new Error("Invalid JSON format"));
            }
        });

        req.on("error", reject);
    });
};

const validateTask = (data, isUpdate = false) => {

    const validStatuses = [
        "Pending",
        "In Progress",
        "Completed"
    ];

    const validPriorities = [
        "Low",
        "Medium",
        "High"
    ];

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return "Request body must be a JSON object";
    }

    if (!isUpdate || data.title !== undefined) {
        if (typeof data.title !== "string" || !data.title.trim()) {
            return "Title is required";
        }
    }

    if (data.description !== undefined &&
        typeof data.description !== "string") {
        return "Description must be a string";
    }

    if (data.status !== undefined &&
        !validStatuses.includes(data.status)) {
        return "Invalid status";
    }

    if (data.priority !== undefined &&
        !validPriorities.includes(data.priority)) {
        return "Invalid priority";
    }

    return null;
};

const server = http.createServer(async (req, res) => {

    try {

        const parsedUrl = new URL(
            req.url,
            `http://${req.headers.host || "localhost"}`
        );

        const pathSegments = parsedUrl.pathname
            .split("/")
            .filter(Boolean);

        const method = req.method;

        if (
            method === "GET" &&
            parsedUrl.pathname === "/api/tasks"
        ) {

            const tasks = await readTasks();

            return sendResponse(res, 200, {
                message: "Tasks fetched successfully",
                count: tasks.length,
                tasks
            });
        }

        if (
            pathSegments[0] !== "api" ||
            pathSegments[1] !== "tasks" ||
            pathSegments.length > 3 ||
            pathSegments.length < 2
        ) {
            return sendResponse(res, 404, {
                message: "Route not found"
            });
        }

        if (
            method === "GET" &&
            pathSegments.length === 3
        ) {

            const taskId = decodeURIComponent(pathSegments[2]);

            const tasks = await readTasks();

            const task = tasks.find(
                (item) => item.id === taskId
            );

            if (!task) {
                return sendResponse(res, 404, {
                    message: "Task not found"
                });
            }

            return sendResponse(res, 200, {
                message: "Task fetched successfully",
                task
            });
        }

        if (
            method === "POST" &&
            pathSegments.length === 2
        ) {

            const body = await getRequestBody(req);

            const validationError = validateTask(body);

            if (validationError) {
                return sendResponse(res, 400, {
                    message: validationError
                });
            }

            const tasks = await readTasks();

            const newTask = {
                id: crypto.randomUUID(),
                title: body.title.trim(),
                description: body.description || "",
                status: body.status || "Pending",
                priority: body.priority || "Medium",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            tasks.push(newTask);

            await writeTasks(tasks);

            taskEmitter.emit("taskCreated", newTask);

            return sendResponse(res, 201, {
                message: "Task created successfully",
                task: newTask
            });
        }

        if (
            method === "PUT" &&
            pathSegments.length === 3
        ) {

            const taskId = decodeURIComponent(pathSegments[2]);

            const body = await getRequestBody(req);

            const tasks = await readTasks();

            const taskIndex = tasks.findIndex(
                (item) => item.id === taskId
            );

            if (taskIndex === -1) {
                return sendResponse(res, 404, {
                    message: "Task not found"
                });
            }

            const validationError = validateTask(body, true);

            if (validationError) {
                return sendResponse(res, 400, {
                    message: validationError
                });
            }

            const allowedFields = [
                "title",
                "description",
                "status",
                "priority"
            ];

            const updates = {};

            allowedFields.forEach((field) => {
                if (body[field] !== undefined) {
                    updates[field] =
                        field === "title"
                            ? body[field].trim()
                            : body[field];
                }
            });

            const updatedTask = {
                ...tasks[taskIndex],
                ...updates,
                updatedAt: new Date().toISOString()
            };

            tasks[taskIndex] = updatedTask;

            await writeTasks(tasks);

            taskEmitter.emit("taskUpdated", updatedTask);

            return sendResponse(res, 200, {
                message: "Task updated successfully",
                task: updatedTask
            });
        }

        if (
            method === "DELETE" &&
            pathSegments.length === 3
        ) {

            const taskId = decodeURIComponent(pathSegments[2]);

            const tasks = await readTasks();

            const taskIndex = tasks.findIndex(
                (item) => item.id === taskId
            );

            if (taskIndex === -1) {
                return sendResponse(res, 404, {
                    message: "Task not found"
                });
            }

            const deletedTask = tasks[taskIndex];

            tasks.splice(taskIndex, 1);

            await writeTasks(tasks);

            taskEmitter.emit("taskDeleted", taskId);

            return sendResponse(res, 200, {
                message: "Task deleted successfully",
                task: deletedTask
            });
        }

        return sendResponse(res, 405, {
            message: "Method not allowed"
        });

    } catch (error) {

        console.error("Server Error:", error.message);

        const statusCode =
            error.message === "Invalid JSON format" ? 400 : 500;

        return sendResponse(res, statusCode, {
            message: error.message === "Invalid JSON format"
                ? error.message
                : "Internal Server Error"
        });
    }
});

server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
