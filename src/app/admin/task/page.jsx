"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import Sidebar from "@/app/components/Sidebar";
import dayjs from "dayjs";




export default function TaskPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    const [activeTab, setActiveTab] = useState("my");
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);


    const [myTasks, setMyTasks] = useState([]);
    const [assignedByMe, setAssignedByMe] = useState([]);
    const [totalTasks, setTotalTasks] = useState([]);


    const [editMode, setEditMode] = useState(false);
    const [editTaskData, setEditTaskData] = useState(null);


    const [users, setUsers] = useState([]);
    const [userLoading, setUserLoading] = useState(false);
    const [showUserList, setShowUserList] = useState(false);

    const [formData, setFormData] = useState({
        assignedTo: "",
        assignedToEmail: "",
        assignedToTeam: "",
        title: "",
        description: "",
        dueDate: "",
        priority: "",
        files: null,
    });

    // comment state
    const [comment, setComment] = useState("");
    const [number, setNumber] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");



    /* ---------------- AUTH GUARD ---------------- */
    useEffect(() => {
        if (loading) return;

        if (!user || user.role !== "admin") {
            router.replace("/login");
        }
    }, [user, loading, router]);


    const userEmail =
        user?.email ||
        user?.user?.email ||
        "";

    const assignedByUser = {
        username: user?.username || user?.user?.username,
        email: userEmail,
        role: user?.role || user?.user?.role,
        team: user?.team || user?.user?.team,
    };

    /* ---------------- FETCH USERS ---------------- */
    const fetchUsers = async (search = "") => {
        try {
            const token = JSON.parse(localStorage.getItem("user"))?.token;
            setUserLoading(true);

            const res = await fetch(
                `/api/users/list?search=${search}&page=1`,
            { headers: {
                authorization: `Bearer ${user.token}`,
        }, }
);
            const data = await res.json();
            setUsers(data.users || []);
        } catch (error) {
            console.error("Failed to load users");
        } finally {
            setUserLoading(false);
        }
    };

    /* ---------------- FETCH TASKS ---------------- */
    const fetchMyTasks = async () => {
        if (!userEmail) return;
        const token = JSON.parse(localStorage.getItem("user"))?.token;

        const res = await fetch(`/api/task/my`, {
            headers: {
                authorization: `Bearer ${token}`,
            },
        });
        const data = await res.json();
        setMyTasks(data.tasks || []);
    };

    const fetchAssignedTasks = async () => {
        if (!userEmail) return;
        const token = JSON.parse(localStorage.getItem("user"))?.token;

        const res = await fetch(`/api/task/assigned`, {
            headers: {
                authorization: `Bearer ${token}`,
            },
        });

        const data = await res.json();
        setAssignedByMe(data.tasks || []);
    };

    const fetchTotalTasks = async () => {
        const token = JSON.parse(localStorage.getItem("user"))?.token;

        const res = await fetch("/api/task/all", {
            headers: {
                authorization: `Bearer ${token}`,
            },
        });

        const data = await res.json();
        setTotalTasks(data.tasks || []);
    };


    useEffect(() => {
        if (!user) return;

        fetchMyTasks();
        fetchAssignedTasks();

        if (user.role === "admin") {
            fetchTotalTasks();
        }
    }, [user]);

    /* ---------------- SUBMIT COMMENT ---------------- */
    const submitComment = async () => {
        if (!comment) {
            alert("Write comment first");
            return;
        }

        try {
            setSubmitting(true);
            const token = JSON.parse(localStorage.getItem("user"))?.token;

            const res = await fetch("/api/task/add-comment", {
                method: "POST",
               headers: {
            authorization: `Bearer ${token}`,
          },
            body: JSON.stringify({
            taskId: selectedTask._id,
            message: comment,
            number: number ? Number(number) : undefined,
            })
,
            });

            const data = await res.json();

            if (data.success) {
                setSelectedTask(data.task);
                setAssignedByMe((prev) =>
                    prev.map((t) =>
                        t._id === data.task._id ? data.task : t
                    )
                );

                setMyTasks((prev) =>
                    prev.map((t) =>
                        t._id === data.task._id ? data.task : t
                    )
                );

                setComment("");
                setNumber("");

                setShowViewModal(false);
                setSelectedTask(null);

            }
        } catch {
            alert("Failed to submit comment");
        } finally {
            setSubmitting(false);
        }
    };

    // handle create task
    const handleCreateTask = async () => {
        if (!formData.assignedTo || !formData.title) {
            alert("Assign To and Task Title are required");
            return;
        }

        try {
            const fd = new FormData();

            fd.append("title", formData.title);
            fd.append("description", formData.description);
            fd.append("dueDate", formData.dueDate);
            fd.append("priority", formData.priority);

            fd.append(
                "assignedTo",
                JSON.stringify({
                    username: formData.assignedTo,
                    email: formData.assignedToEmail,
                    team: formData.assignedToTeam,
                })
            );

            fd.append("assignedBy", JSON.stringify(assignedByUser));
            if (formData.files) {
                for (let file of formData.files) {
                    fd.append("files", file);
                }
            }
            const token = JSON.parse(localStorage.getItem("user"))?.token;

            const res = await fetch("/api/task/create", {
                method: "POST",
                headers: {
            authorization: `Bearer ${token}`,
          },
                body: fd, 
            });

            const data = await res.json();

            if (data.success) {
                setShowCreateModal(false);

                setFormData({
                    assignedTo: "",
                    assignedToEmail: "",
                    assignedToTeam: "",
                    title: "",
                    description: "",
                    dueDate: "",
                    priority: "",
                    files: null,
                });

                fetchAssignedTasks();
                setShowViewModal(false);   //  ADD THIS
                setSelectedTask(null);
            } else {
                alert("Task creation failed");
            }
        } catch (error) {
            alert("Server error");
        }
    };


    // handle update task
    const handleUpdateTask = async () => {
        try {
            const token = JSON.parse(localStorage.getItem("user"))?.token;
            const res = await fetch("/api/task/update", {
                method: "PUT",
               headers: {
            authorization: `Bearer ${token}`,
          },
                body: JSON.stringify(editTaskData),
            });
            if (res.status === 401 || res.status === 403) {
        console.warn("Session invalid. Logging out...");

        localStorage.removeItem("user");
        window.location.href = "/login";
        return;
      }

            const data = await res.json();

            if (data.success) {
                setSelectedTask(data.task);
                setEditMode(false);

                setAssignedByMe((prev) =>
                    prev.map((t) =>
                    t._id === data.task._id ? data.task : t
                    )
                );
            }
            setShowViewModal(false);   //  ADD THIS
            setSelectedTask(null);
        } catch (error) {
            alert("Task update failed");
        }
    };

    //  complete submits task)
    const handleCompleteTask = async () => {
        if (!selectedTask?._id) return;

        try {
            const token = JSON.parse(localStorage.getItem("user"))?.token;
            const res = await fetch("/api/task/complete", {
                method: "POST",
                headers: {
            authorization: `Bearer ${token}`,
          },

                body: JSON.stringify({
                    taskId: selectedTask._id,
                    status: "COMPLETED",
                }),
            });

            const data = await res.json();

            if (data.success) {
                setSelectedTask(data.task);

                setMyTasks((prev) =>
                    prev.map((t) =>
                        t._id === data.task._id ? data.task : t
                    )
                );

                setAssignedByMe((prev) =>
                    prev.map((t) =>
                        t._id === data.task._id ? data.task : t
                    )
                );

                setEditMode(false);
                setShowViewModal(false);   //  ADD THIS
                setSelectedTask(null);   
                alert("Task completed successfully ");
            } else {
            alert("Task update failed");
            }
        } catch (error) {
            alert("Server error");
        }
    };

    // Overdue check
    const getFinalStatus = (task) => {
        const isPastDue =
            task.dueDate && dayjs(task.dueDate).isBefore(dayjs(), "day");

        // overdue and not submitted
        if (isPastDue && task.status !== "COMPLETED") {
            return "OVERDUE";
        }

        // submitted after due date
        if (isPastDue && task.status === "COMPLETED") {
            return "OVERDUE / COMPLETED";
        }

        return task.status;
    };


    // const isOverdue = selectedTask && getFinalStatus(selectedTask) === "OVERDUE";


    const taskList =
    activeTab === "my"
        ? myTasks
        : activeTab === "assigned"
        ? assignedByMe
        : totalTasks;


    const filteredTasks = taskList.filter((task) => {
            const name =
                activeTab === "my"
                ? task.assignedBy?.name || ""
                : task.assignedTo?.name || "";
    
            const matchName = name
                .toLowerCase()
                .includes(searchText.toLowerCase());
    
            const isPastDue =
                task.dueDate && dayjs(task.dueDate).isBefore(dayjs(), "day");
    
            let matchStatus = true;
    
            //  ALL → everything
            if (statusFilter === "ALL") {
                matchStatus = true;
            }
    
            //  PENDING → only pending (not overdue)
            else if (statusFilter === "PENDING") {
                matchStatus =
                task.status !== "COMPLETED" && !isPastDue;
            }
    
            //  COMPLETED → completed + overdue/completed
            else if (statusFilter === "COMPLETED") {
                matchStatus = task.status === "COMPLETED";
            }
    
            //  OVERDUE → overdue only (not completed)
            else if (statusFilter === "OVERDUE") {
                matchStatus =
                task.status !== "COMPLETED" && isPastDue;
            }
    
            return matchName && matchStatus;
        });


    const statusColor = (status) => {
        switch (status) {
            case "PENDING":
                return "bg-yellow-200 text-yellow-700";
            case "IN_PROGRESS":
                return "bg-blue-200 text-blue-700";
            case "COMPLETED":
                return "bg-green-200 text-green-700";
            case "OVERDUE":
                return "bg-red-200 text-red-700";
            case "OVERDUE / COMPLETED":
                return "bg-orange-200 text-orange-700";
            default:
                return "bg-gray-200";
        }
    };



    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Loading...
            </div>
        );
    }
    
    if (!user) return null;

    return (
        <div className="flex min-h-screen bg-[#f5f7f6]">
            <Sidebar />

            <div className="flex-1 p-6">
                {/* HEADER */}
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-xl font-semibold text-[#2f7a5b]">
                        Your Tasks
                    </h1>

                    {/* SEARCH */}
                    <div className="flex flex-1 max-w-md mr-4 border rounded overflow-hidden">
                        <input
                            type="text"
                            placeholder={
                                activeTab === "my"
                                    ? "Search by assigned by name..."
                                    : "Search by assigned to name..."
                            }
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            className="flex-1 border p-2 rounded mr-0 outline-none text-sm"
                        />
                    </div>
                    {/* STATUS FILTER */}
                    <div className="mr-4">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="border p-2 rounded text-sm min-w-[120px] "
                        >
                            <option value="ALL">All</option>
                            <option value="PENDING">Pending</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="OVERDUE">Overdue</option>
                        </select>
                    </div>

                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-[#2f7a5b] text-white px-4 py-2 rounded text-sm"
                    >
                        Assign Task
                    </button>
                </div>

                {/* TABS */}
                <div className="flex gap-3 mb-6 text-sm">
                    <button
                        onClick={() => setActiveTab("my")}
                        className={`px-4 py-1 rounded ${
                        activeTab === "my"
                            ? "bg-[#2f7a5b] text-white"
                            : "bg-gray-200"
                        }`}
                    >
                        My Tasks
                    </button>

                    <button
                        onClick={() => setActiveTab("assigned")}
                        className={`px-4 py-1 rounded ${
                        activeTab === "assigned"
                            ? "bg-[#2f7a5b] text-white"
                            : "bg-gray-200"
                        }`}
                    >
                        Assigned By Me
                    </button>

                    {user.role === "admin" && (
                        <button
                            onClick={() => setActiveTab("total")}
                            className={`px-4 py-1 rounded ${
                                activeTab === "total"
                                    ? "bg-[#2f7a5b] text-white"
                                    : "bg-gray-200"
                            }`}
                        >
                            Total Tasks ({totalTasks.length})
                        </button>
                    )}

                </div>

                {/* TASK LIST */}
                <div className="bg-white border rounded-lg p-4 max-h-[500px] overflow-y-auto">
                    {taskList.length === 0 ? (
                        <p className="text-sm text-gray-500">
                            No tasks available.
                        </p>
                    ) : (
                        filteredTasks.map((task) => (
                            <div
                                key={task._id}
                                onClick={() => {
                                    setSelectedTask({
                                        ...task,
                                        comments: task.comments || [],
                                        attachments: task.attachments || [],
                                    });
                                    setShowViewModal(true);
                                }}
                                className="border p-3 rounded mb-2 cursor-pointer hover:bg-gray-50 flex justify-between"
                            >
                                {/* LEFT SIDE */}
                                <div>
                                    
                                    <p className="text-sm font-medium">
                                        {activeTab === "my" && (
                                            <>Assigned By: {task.assignedBy?.name || "N/A"}</>
                                        )}

                                        {activeTab === "assigned" && (
                                            <>Assigned To: {task.assignedTo?.name || "N/A"}</>
                                        )}

                                        {activeTab === "total" && (
                                            <>
                                                Assigned By: {task.assignedBy?.name || "N/A"}
                                                <br />
                                                Assigned To: {task.assignedTo?.name || "N/A"}
                                            </>
                                        )}
                                    </p>


                                    <p className="text-sm font-medium">
                                        {task.title}
                                    </p>

                                    <p className="text-xs text-gray-500">
                                        Due:{" "}
                                        {task.dueDate
                                            ? dayjs(task.dueDate).format("DD MMM YYYY")
                                            : "N/A"}
                                    </p>
                                </div>

                                {/* RIGHT SIDE STATUS */}
                                <div className="flex items-center  justify-center">
                                    <span
                                        className={`text-xs font-semibold
                                        px-6 py-2
                                        min-w-[160px]
                                        text-center
                                        rounded-full
                                        transition-all duration-300 ease-in-out
                                        hover:scale-105
                                        ${statusColor(getFinalStatus(task))}`}
                                    >
                                        {getFinalStatus(task)}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>

            </div>

            {/* CREATE TASK MODAL */}
            {showCreateModal && (
                <Modal
                    title="Assign Task"
                    onClose={() => setShowCreateModal(false)}
                >
                    <Section title="Assign To">
                        <Input
                            label="Search User"
                            value={formData.assignedTo}
                            onChange={(e) => {
                                const value = e.target.value;

                                setFormData({
                                    ...formData,
                                    assignedTo: value,
                                });

                                setShowUserList(true);

                                if (value.length > 0) {
                                    fetchUsers(value);
                                } else {
                                    setUsers([]);
                                }
                            }}
                        />

                        {showUserList && (
                            <div className="border mt-1 rounded bg-white max-h-60 overflow-y-auto">
                                {userLoading ? (
                                    <p className="p-2 text-sm text-gray-500">
                                        Searching...
                                    </p>
                                ) : users.length === 0 ? (
                                    <p className="p-2 text-sm text-gray-500">
                                        No users found
                                    </p>
                                ) : (
                                    users.map((u) => (
                                        <div
                                            key={u._id}
                                            onClick={() => {
                                                setFormData({
                                                    ...formData,
                                                    assignedTo: u.username,
                                                    assignedToEmail: u.email,
                                                    assignedToTeam: u.team,
                                                });
                                                setShowUserList(false);
                                            }}
                                            className="p-2 cursor-pointer hover:bg-gray-100 text-sm"
                                        >
                                            {u.username} — {u.role}
                                        </div>
                                    ))
                                )}
                            </div>
                        )}

                        <Input
                            label="Email"
                            value={formData.assignedToEmail}
                            disabled
                        />
                    </Section>

                    <Section title="Task Details">
                        <Input
                            label="Task Title"
                            value={formData.title}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    title: e.target.value,
                                })
                            }
                        />

                        <Input
                            type="date"
                            label="Due Date"
                            value={formData.dueDate}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    dueDate: e.target.value,
                                })
                            }
                        />

                        <Textarea
                            label="Description"
                            value={formData.description}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    description: e.target.value,
                                })
                            }
                        />

                        <select
                            className="w-full border p-2 rounded"
                            value={formData.priority}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    priority: e.target.value,
                                })
                            }
                        >
                            <option value="">Select Priority</option>
                            <option>Low</option>
                            <option>Medium</option>
                            <option>High</option>
                        </select>

                        <input
                            type="file"
                            multiple
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    files: e.target.files,
                                })
                            }
                            className="w-full border p-2 rounded"
                        />

                    </Section>

                    <div className="flex justify-end mt-6">
                        <button
                            onClick={handleCreateTask}
                            className="bg-[#2f7a5b] text-white px-4 py-2 rounded"
                        >
                            Assign Task
                        </button>
                    </div>
                </Modal>
            )}

            {/* VIEW TASK */}
            {showViewModal && selectedTask && (
                <Modal
                    title="Task Details"
                    onClose={() => setShowViewModal(false)}
                >
                    <Input
                        label="Title"
                        value={editMode ? editTaskData.title : selectedTask.title}
                        disabled={!editMode}
                        onChange={(e) =>
                            setEditTaskData({ ...editTaskData, title: e.target.value })
                        }
                    />

                    <Textarea
                        label="Description"
                        value={editMode ? editTaskData.description : selectedTask.description}
                        disabled={!editMode}
                        onChange={(e) =>
                            setEditTaskData({ ...editTaskData, description: e.target.value })
                        }
                    />

                    <div>
                        <label className="text-sm font-medium">Due Date</label>
                        <input
                            type="date"
                            value={
                                editMode
                                ? editTaskData.dueDate
                                : selectedTask.dueDate
                                ? dayjs(selectedTask.dueDate).format("YYYY-MM-DD")
                                : ""
                            }
                            disabled={!editMode}
                            onChange={(e) =>
                                setEditTaskData({ ...editTaskData, dueDate: e.target.value })
                            }
                            className="w-full border p-2 rounded"
                        />
                    </div>


                    {/* ASSIGN DETAILS */}
                    <div className="mt-4 border-t pt-3 text-sm">

                        {activeTab === "total" ? (
                            <>
                                <p className="font-semibold mb-2">Assignment Details</p>

                                <p>
                                    <b>Assigned By:</b> {selectedTask.assignedBy?.name || "N/A"}
                                </p>
                                <p>
                                    <b>Email:</b> {selectedTask.assignedBy?.email || "N/A"}
                                </p>

                                <hr className="my-2" />

                                <p>
                                    <b>Assigned To:</b> {selectedTask.assignedTo?.name || "N/A"}
                                </p>
                                <p>
                                    <b>Email:</b> {selectedTask.assignedTo?.email || "N/A"}
                                </p>
                            </>
                        ) : activeTab === "my" ? (
                            <>
                                <p className="font-semibold mb-2">Assigned By</p>
                                <p><b>Name:</b> {selectedTask.assignedBy?.name || "N/A"}</p>
                                <p><b>Email:</b> {selectedTask.assignedBy?.email || "N/A"}</p>
                                <p><b>Team:</b> {selectedTask.assignedBy?.team || "N/A"}</p>
                            </>
                        ) : (
                            <>
                                <p className="font-semibold mb-2">Assigned To</p>
                                <p><b>Name:</b> {selectedTask.assignedTo?.name || "N/A"}</p>
                                <p><b>Email:</b> {selectedTask.assignedTo?.email || "N/A"}</p>
                                <p><b>Team:</b> {selectedTask.assignedTo?.team || "N/A"}</p>
                            </>
                        )}

                    </div>


                    {/* SUBMITTED DATE */}
                    {selectedTask?.submittedAt && (
                        <div className="mt-3 text-sm text-green-700">
                            <b>Submitted on:</b>{" "}
                            {dayjs(selectedTask.submittedAt).format("DD MMM YYYY")}
                        </div>
                    )}

                    {/* ================= ATTACHMENTS ================= */}
                    {selectedTask.attachments?.length > 0 && (
                        <div className="mt-4 border-t pt-3 text-sm">
                            <p className="font-semibold mb-2">Attachments</p>

                            {selectedTask.attachments.map((file, index) => (
                                <a
                                    key={index}
                                    href={file.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block text-blue-600 underline text-sm mb-1"
                                >
                                    {file.name}
                                </a>
                            ))}
                        </div>
                    )}

                    {/* COMMENT SECTION */}
                    {activeTab === "my" && (

                        <div className="mt-4 border-t pt-3 text-sm">
                            <p className="font-semibold mb-2">Add Comment</p>

                            <textarea
                                rows={3}
                                placeholder="Write comment..."
                                className="w-full border p-2 rounded mb-3"
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                            />
                            <div className="flex gap-3 mb-6 text-sm">
                                <button
                                    onClick={submitComment}
                                    className="bg-[#2f7a5b] text-white px-4 py-2 rounded text-sm"
                                >
                                    Submit Comment
                                </button>

                                <button
                                    onClick={handleCompleteTask}
                                    disabled={selectedTask.status === "COMPLETED"}
                                    className={`px-4 py-2 rounded text-sm ${
                                        selectedTask.status === "COMPLETED"
                                        ? "bg-gray-400 cursor-not-allowed"
                                        : "bg-[#2f7a5b] text-white"
                                    }`}
                                >
                                    Submit Task
                                </button>
                            </div>


                        </div>

                    )}

                    {/* ================= ASSIGNED BY ME (READ ONLY) ================= */}
                    {activeTab === "assigned" && (
                        <div className="mt-4 border-t pt-3 text-sm">
                            <p className="font-semibold mb-2">Task Updates</p>

                            {(selectedTask.comments || []).length === 0 ? (
                                <p className="text-xs text-gray-500">No comments yet.</p>
                            ) : (
                                selectedTask.comments.map((c, index) => (
                                    <div
                                        key={index}
                                        className="border rounded p-2 mb-2 bg-gray-50"
                                    >
                                        <p className="text-sm">{c.message}</p>

                                        <p className="text-xs text-gray-400 mt-1">
                                            {dayjs(c.createdAt).format(
                                            "DD MMM YYYY • hh:mm A"
                                            )}
                                        </p>
                                    </div>
                                ))
                            )}

                            {/* EDIT BUTTON */}
                            <button
                                className="mt-3 bg-blue-600 text-white px-4 py-2 rounded text-sm"
                                onClick={() => {
                                    setEditMode(true);
                                    setEditTaskData({
                                        _id: selectedTask._id,
                                        title: selectedTask.title || "",
                                        description: selectedTask.description || "",
                                        dueDate: selectedTask.dueDate
                                            ? dayjs(selectedTask.dueDate).format("YYYY-MM-DD")
                                            : "",
                                    });
                                }}
                            >
                                Edit Task
                            </button>

                            {/* update task */}
                            {editMode && (
                                <button
                                    onClick={handleUpdateTask}
                                    className="mt-3 ml-2 bg-green-600 text-white px-4 py-2 rounded text-sm"
                                >
                                    Update Task
                                </button>
                            )}
                        </div>
                    )}
                </Modal>
            )}
        </div>
    );
}

/* ================= REUSABLE ================= */

function Section({ title, children }) {
    return (
        <div className="mb-5">
            <h3 className="font-semibold text-sm mb-3">{title}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {children}
            </div>
        </div>
    );
}

function Input({ label, value, onChange, disabled, type = "text" }) {
    return (
        <div>
            <label className="text-sm font-medium">{label}</label>
            <input
                type={type}
                value={value}
                onChange={onChange}
                disabled={disabled}
                className="w-full border p-2 rounded bg-gray-100"
            />
        </div>
    );
}

function Textarea({ label, value, onChange, disabled }) {
    return (
        <div className="md:col-span-2">
            <label className="text-sm font-medium">{label}</label>
            <textarea
                rows={3}
                value={value}
                onChange={onChange}
                disabled={disabled}
                className="w-full border p-2 rounded bg-gray-100"
            />
        </div>
    );
}

function Modal({ children, title, onClose }) {
    return (
        <div
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
            onClick={onClose}
        >
            <div
                className="bg-white p-6 rounded-lg w-[650px]"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="font-semibold text-lg mb-4">
                    {title}
                </h2>
                {children}
                <div className="flex justify-end mt-4">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-400 rounded"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

