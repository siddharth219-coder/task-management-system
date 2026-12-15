
const EventEmitter = require("events");

const taskEmitter = new EventEmitter();

taskEmitter.on("taskCreated", (task) => {
    console.log("New Task Created:", task.title);
});

taskEmitter.on("taskUpdated", (task) => {
    console.log("Task Updated:", task.title);
});

taskEmitter.on("taskDeleted", (taskId) => {
    console.log("Task Deleted. ID:", taskId);
});

module.exports = taskEmitter;
