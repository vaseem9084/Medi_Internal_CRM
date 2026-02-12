"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import Sidebar from "@/app/components/Sidebar";

export default function UserListPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  //  STATES 
  const [users, setUsers] = useState([]);

  // pagination (backend)
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // UI
  const [selectedUser, setSelectedUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");

  // form
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("employee");
  const [team, setTeam] = useState("");

  // ================= AUTH =================
  useEffect(() => {
    if (loading) return;

    if (!user || user.role !== "admin") {
      router.replace("/login");
    }
  }, [user, loading, router]);

  //  FETCH USERS 
  const fetchUsers = async (page = 1, searchValue = search) => {
    try {
      const res = await fetch(
  `/api/users/list?page=${page}&search=${searchValue}`,
  {
    headers: {
      Authorization: `Bearer ${user.token}`,
    },
  }
);

if (res.status === 401 || res.status === 403) {
        console.warn("Session invalid. Logging out...");

        localStorage.removeItem("user");
        window.location.href = "/login";
        return;
      }

      const data = await res.json();

      setUsers(data.users || []);
      setCurrentPage(data.currentPage || 1);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") {
      fetchUsers(1);
    }
  }, [user]);

  // SEARCH
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers(1, search);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // ADD USER 
  const handleAddUser = async (e) => {
    e.preventDefault();
    setMessage("");

    const res = await fetch("/api/users/add", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${user.token}`,
  },
  body: JSON.stringify({ username, email, role, team }),
});


    const data = await res.json();

    if (!res.ok) {
      setMessage(data.message || "Error adding user");
      return;
    }

    setMessage("User added successfully");
    setUsername("");
    setEmail("");
    setRole("employee");
    setTeam("");
    setShowForm(false);

    fetchUsers(currentPage);
  };

  // DELETE USER 
  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this user?")) return;

    await fetch(`/api/users/delete/${id}`, {
  method: "DELETE",
  headers: {
    Authorization: `Bearer ${user.token}`,
  },
});


    fetchUsers(currentPage);
  };

  // LOADING 
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Checking access...
      </div>
    );
  }

  // UI 
  return (
    <div className="flex min-h-screen bg-[#f5f7f6]">
      <Sidebar />

      <div className="flex-1 p-6">
        {/* TOP BAR */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-[#2f7a5b] text-lg">
            User List
          </h2>

          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Search by username..."
              className="border px-3 py-2 rounded text-sm w-64"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <button
              onClick={() => setShowForm(true)}
              className="bg-[#2f7a5b] text-white px-4 py-2 rounded text-sm"
            >
              Add User
            </button>
          </div>
        </div>

        {/* USERS TABLE */}
        <div className="bg-white border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-left">Username</th>
                <th className="p-3 text-left">Email</th>
                <th className="p-3 text-left">Role</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-t">
                  <td className="p-3">{user.username}</td>
                  <td className="p-3">{user.email}</td>
                  <td className="p-3 capitalize">{user.role}</td>
                  <td className="p-3 flex gap-2">
                    <button
                      onClick={() => setSelectedUser(user)}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-xs"
                    >
                      View
                    </button>

                    <button
                      onClick={() => handleDelete(user._id)}
                      className="bg-red-600 text-white px-3 py-1 rounded text-xs"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-gray-500">
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex justify-center items-center mt-4 gap-3">
          <button
            onClick={() => fetchUsers(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-4 py-1 border rounded disabled:opacity-50"
          >
            Prev
          </button>

          <span className="text-sm">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => fetchUsers(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-4 py-1 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>

        {/* USER DETAILS MODAL */}
        {selectedUser && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-[400px] shadow-lg">
              <h3 className="text-lg font-semibold mb-4">
                User Details
              </h3>

              <p><strong>Username:</strong> {selectedUser.username}</p>
              <p><strong>Team:</strong> {selectedUser.team}</p>
              <p><strong>Email:</strong> {selectedUser.email}</p>
              <p><strong>Role:</strong> {selectedUser.role}</p>
              <p><strong>ID:</strong> {selectedUser._id}</p>

              <button
                onClick={() => setSelectedUser(null)}
                className="mt-4 bg-gray-700 text-white px-4 py-2 rounded"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* ADD USER MODAL */}
        {showForm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-[420px] shadow-lg">
              <h3 className="text-lg font-semibold mb-4">
                Add New User
              </h3>

              <form onSubmit={handleAddUser}>
                <input
                  type="text"
                  placeholder="Username"
                  className="w-full border p-2 rounded mb-3"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />

                <input
                  type="text"
                  placeholder="Team"
                  className="w-full border p-2 rounded mb-3"
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                  required
                />

                <input
                  type="email"
                  placeholder="Email"
                  className="w-full border p-2 rounded mb-3"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <select
                  className="w-full border p-2 rounded mb-4"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="employee">Employee</option>
                  <option value="finance">Finance</option>
                  <option value="admin">Admin</option>
                </select>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="bg-[#2f7a5b] text-white px-4 py-2 rounded"
                  >
                    Save User
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="border px-4 py-2 rounded"
                  >
                    Cancel
                  </button>
                </div>

                {message && (
                  <p className="text-sm mt-3 text-green-600">
                    {message}
                  </p>
                )}
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
