


import { sendEmailSES } from "@/lib/sendEmailSES";
import { loadTemplate } from "@/lib/loadTemplate";


///Reset Password Mail
export async function sendResetEmail(email, token) {
  const resetLink = `${process.env.NEXT_PUBLIC_URL}/reset-password/${token}`;
  console.log(resetLink)

  const html = loadTemplate("resetPassword.html", {
    RESET_LINK: resetLink,
  });

  console.log(html)

  await sendEmailSES({
    to: email,
    subject: "Set your password",
    html,
  });
}


///Admin → Employee Decision Mail
/// Admin → Employee (+ Finance if provided)
export async function sendRequestStatusEmail({
  to,                     // employee email (existing)
  requesterName,
  status,
  reason,
  financeEmails = [],     //  OPTIONAL (new)
}) {
  const isApproved = status === "approved";

  const html = loadTemplate("adminDecision.html", {
    NAME: requesterName || "Team Member",
    STATUS: isApproved ? "approved" : "rejected",
    COLOR: isApproved ? "#2e7d32" : "#c62828",
    REASON_BLOCK: !isApproved
      ? `<p><strong>Reason:</strong> ${reason || "No reason provided"}</p>`
      : "",
  });

  /* ---------- Build email jobs ---------- */
  const emailJobs = [
    // Employee (existing behavior)
    sendEmailSES({
      to,
      subject: isApproved
        ? "Purchase Request Approved"
        : "Purchase Request Rejected",
      html,
    }),

    // Finance (optional, many)
    ...financeEmails.map((email) =>
      sendEmailSES({
        to: email,
        subject: isApproved
          ? "Admin Approved Purchase Request"
          : "Admin Rejected Purchase Request",
        html,
      })
    ),
  ];

  /* ---------- Send in parallel ---------- */
  await Promise.all(emailJobs);
}




///Finance → Employee + Admin (Parallel)
export async function sendFinanceDecisionEmails({
  employeeEmail,
  employeeName,
  adminEmail,
  status,
  reason,
  requestId,
}) {
  const isApproved = status === "approved";

  const employeeHtml = loadTemplate("financeEmployee.html", {
    NAME: employeeName,
    STATUS: isApproved ? "approved" : "rejected",
    COLOR: isApproved ? "#2e7d32" : "#c62828",
    MESSAGE: isApproved
      ? "Your request is forwarded to Admin for final approval."
      : `Reason: ${reason || "No reason provided"}`,
  });

  const adminHtml = loadTemplate("financeAdmin.html", {
    STATUS: isApproved ? "approved" : "rejected",
    COLOR: isApproved ? "#2e7d32" : "#c62828",
    REASON_BLOCK: !isApproved
      ? `<p>Reason: ${reason}</p>`
      : "",
    ACTION_BUTTON: isApproved
      ? `<a href="${process.env.NEXT_PUBLIC_URL}/admin/view/${requestId}">
           Review Request
         </a>`
      : "",
  });

  await Promise.all([
    sendEmailSES({
      to: employeeEmail,
      subject: "Finance Review Update",
      html: employeeHtml,
    }),
    sendEmailSES({
      to: adminEmail,
      subject: "Finance Action Required",
      html: adminHtml,
    }),
  ]);
}



// sendmail for new request

export async function sendNewRequestToFinance({
  financeEmails,
  requesterName,
  team,
  purchaseType,
  urgency,
  requestId,
}) {
  const html = loadTemplate("financeNewRequest.html", {
    NAME: requesterName,
    TEAM: team,
    TYPE: purchaseType,
    URGENCY: urgency,
    VIEW_LINK: `${process.env.NEXT_PUBLIC_URL}/finance/view/${requestId}`,
  });

  const emailJobs = financeEmails.map((email) =>
    sendEmailSES({
      to: email,
      subject: "New Purchase Request Submitted",
      html,
    })
  );

  await Promise.all(emailJobs);
}

//task close mail to admin
/// Finance → Admin 
export async function sendFinanceClosureEmailToAdmin({
  adminEmail,
  employeeName,
  actualAmount,
}) {
  const html = loadTemplate("financeClosureAdmin.html", {
    NAME: employeeName || "Employee",
    AMOUNT: actualAmount,
  });

  await sendEmailSES({
    to: adminEmail,
    subject: "Purchase Request Closed by Finance",
    html,
  });
}


// create task mail
export async function sendTaskAssignedEmail({
  to,              // employee email
  employeeName,    // employee name
  taskTitle,       // task title
  assignedByName,  // admin name
}) {
  const html = loadTemplate("taskAssigned.html", {
    NAME: employeeName || "Team Member",
    TASK_TITLE: taskTitle,
    ASSIGNED_BY: assignedByName || ".....",
  });

  // return true

  await sendEmailSES({
    to,
    subject: "New Task Assigned",
    html,
  });
}


// Complete task mail
export async function sendTaskCompletedEmail({
  to,
  taskTitle,
  completedByName,
}) {
  const html = loadTemplate("taskCompleted.html", {
    TASK_TITLE: taskTitle,
    COMPLETED_BY: completedByName,
  });

  // return true

  await sendEmailSES({
    to,
    subject: "Task Completed",
    html,
  });
}

// Update task mail

export async function sendTaskUpdatedEmail({
  to,
  taskTitle,
  updatedByName,
}) {
  const html = loadTemplate("taskUpdated.html", {
    TASK_TITLE: taskTitle,
    UPDATED_BY: updatedByName,
  });

  //return true

  await sendEmailSES({
    to,
    subject: "Task Updated",
    html,
  });
}