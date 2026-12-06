import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion } from 'framer-motion';
import { BookOpen, X, ExternalLink, CheckCircle2, AlertCircle, Clock, Zap } from 'lucide-react';

const GUIDE_CONTENT = `# 🧪 Workflow Testing Guide (Pure Taskade)

## **No External Services Required!**

This guide shows you how to test all automation workflows using **only Taskade features** - no Gmail, no Twilio, no Availity API needed.

---

## 🎯 **Quick Test Overview**

| Workflow | Test Method | Where to See Result |
|----------|-------------|---------------------|
| **Smart Routing** | Add new task to Intake project | Check Taskade notifications |
| **Overdue Escalation** | Wait 1 hour (or manually trigger) | Check Analytics project |
| **Audit Log** | Mark task complete | Check Analytics project |
| **Daily Sync** | Manual trigger | Check workflow monitor |

---

## 📋 **Test 1: Smart Routing & Notifications**

### **What This Tests:**
- Workflow triggers when new medical record added
- Priority-based routing logic
- Task assignment automation
- Taskade internal notifications

### **How to Test:**

#### **Step 1: Add a Test Record**

Go to your **Medical Records Intake** project in Taskade:
- URL: [Medical Records Intake](https://www.taskade.com/d/ACuwFdiVnTyknrmj)

Add a new task with these details:
\`\`\`
Task Name: TEST - Critical Priority Record
Priority: Critical
Status: Received
Patient Name: Test Patient
Record ID: TEST-001
Intake Date: [Today's date]
\`\`\`

#### **Step 2: Watch What Happens**

Within seconds, the workflow will:
1. ✅ Detect the new task
2. ✅ Read the Priority field ("Critical")
3. ✅ Execute the "Critical/High Priority" branch
4. ✅ Send Taskade notification to assigned team member
5. ✅ Update status to "Routing"

#### **Step 3: Verify Results**

**Check Taskade Notifications** (Bell icon in Taskade):
- You should see: "New critical medical record assigned"
- Click notification to jump directly to the task

**Check the Task Itself:**
- Status should update from "Received" → "Routing"
- "Assigned To" field should be populated
- Last Action timestamp should be current

---

## ⏰ **Test 2: Overdue Escalation Checker**

### **What This Tests:**
- Hourly monitoring workflow
- Overdue detection logic
- Escalation notifications
- Analytics logging

### **How to Test:**

#### **Step 1: Create an "Overdue" Record**

In **Medical Records Intake** project, add:
\`\`\`
Task Name: TEST - Overdue Item
Priority: High
Status: Assigned
Intake Date: [5 days ago]
Assigned To: [Your name]
\`\`\`

#### **Step 2: Wait for Hourly Trigger**

The workflow runs every hour on the hour. OR you can:
- Go to Taskade Workflows
- Find "Overdue Escalation & SMS Alerts"
- Click "Run Now" button

#### **Step 3: Check Results**

**In Analytics & Metrics Project:**
- New task created: "ESCALATION: [Patient Name] - [X] hours overdue"
- Includes task link
- Shows assigned team member

**In Taskade Notifications:**
- Alert notification sent
- Click to view overdue item

---

## 📝 **Test 3: Audit Log & Completion Tracking**

### **What This Tests:**
- Completion detection
- Audit trail creation
- Analytics data capture
- Timestamp logging

### **How to Test:**

#### **Step 1: Complete a Test Record**

1. Go to **Medical Records Intake** project
2. Find any task (or use your TEST task)
3. Check it off as complete ✅

#### **Step 2: Workflow Triggers Instantly**

The moment you check the box:
1. ✅ Completion trigger fires
2. ✅ Audit log workflow executes
3. ✅ Analytics entry created

#### **Step 3: Verify Audit Trail**

**Go to Analytics & Metrics Project:**
- URL: [Analytics & Metrics](https://www.taskade.com/d/BAweoikS7a1pRZYk)

**You should see new task:**
\`\`\`
Title: Completed: [Patient Name]
Fields:
- Completed By: [Your name]
- Completed At: [Timestamp]
- Record ID: [Original ID]
- Duration: [Days from intake to completion]
\`\`\`

**This is your audit trail!** Every completion is logged here.

---

## 🎯 **Complete Test Scenario**

Let's test the **entire end-to-end flow**:

### **Scenario: New Critical Medical Record**

#### **1. Create New Record (You)**
\`\`\`
In Medical Records Intake project:
- Add task: "BCBS - Emergency Assessment - John Test"
- Priority: Critical
- Status: Received
- Intake Date: Today
\`\`\`

#### **2. Routing Triggers (Automatic)**
- Within 1 second: Workflow detects new task
- Taskade notification sent to you
- Status updates to "Routing"

#### **3. Assignment (You)**
\`\`\`
In the task:
- Set "Assigned To" field to team member name
- Set Status to "Assigned"
\`\`\`

#### **4. Work on It (Team Member)**
\`\`\`
- Add notes to "Notes" field
- Update Status to "In Review"
- Add completion details
\`\`\`

#### **5. Complete It (Team Member)**
\`\`\`
- Check off the task ✅
\`\`\`

#### **6. Audit Log Creates (Automatic)**
- Instantly: New entry in Analytics project
- Contains: Who, When, Duration, Record details

#### **7. Check for Overdue (Hourly)**
\`\`\`
Next hour:
- Escalation workflow runs
- Checks all open items
- Creates alerts for any overdue
\`\`\`

---

## ✅ **Success Checklist**

After testing, you should have:

- [ ] New tasks trigger routing workflow
- [ ] Taskade notifications arrive for critical items
- [ ] Completed tasks create audit log entries
- [ ] Analytics project captures all completions
- [ ] Overdue checker runs hourly
- [ ] Workflow Monitor shows execution history

---

## 🎓 **Understanding Taskade Notifications**

### **Instead of Email/SMS, Taskade Uses:**

1. **Bell Icon Notifications**
   - Click bell in top-right of Taskade
   - See all workflow alerts
   - Click to jump to task

2. **Task Comments**
   - Workflows can add comments
   - "@mention" team members
   - Creates notification

3. **Project Activity Feed**
   - Every action logged
   - Visible in right sidebar

4. **Browser/Mobile Push**
   - Enable in Taskade settings
   - Get instant alerts
   - Works like SMS but free!

---

## 💡 **Pro Tips**

### **Taskade Notification Best Practices:**

1. **Use Task Assignments**
   - Assigning a task sends notification automatically
   - No workflow needed!

2. **Enable Mobile App Notifications**
   - Download Taskade mobile app
   - Enable push notifications
   - Get instant alerts (better than email!)

3. **Set Up Task Comments**
   - Workflows can add comments
   - Use @mentions for urgent items
   - Creates notification thread

4. **Use Due Dates**
   - Set due dates on critical tasks
   - Taskade sends automatic reminders
   - Built-in escalation!

---

## 🆘 **Troubleshooting**

### **Workflow Not Triggering?**

**Check:**
- Is workflow "Active" in Workflows tab?
- Did you add task to correct project?
- Wait 5 seconds - workflows aren't instant

**Fix:**
- Click "Test" button on workflow
- Check workflow execution logs
- Verify trigger configuration

### **No Notifications Appearing?**

**Check:**
- Taskade notification settings (Profile → Settings)
- Browser notification permissions
- Task assignment fields are filled

**Fix:**
- Enable browser notifications
- Check bell icon in Taskade
- Refresh Taskade page

### **Audit Logs Not Creating?**

**Check:**
- Did you actually complete the task?
- Check Analytics project directly
- Look for recent tasks

**Fix:**
- Try completing another task
- Check workflow execution status
- Verify project connection

---

## 📞 **Support**

**Questions about testing?**
- Check your Workflow Monitor view in the app
- Review workflow execution logs in Taskade
- Test with simple tasks first, then add complexity

**Your automation system is 100% functional within Taskade - no external services required!** 🎉`;

export function TestingGuideViewer() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/30 transition-all font-medium"
      >
        <BookOpen className="w-5 h-5" />
        View Complete Testing Guide
      </button>

      {/* Modal */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl backdrop-blur-xl bg-slate-900/95 border border-white/10 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-cyan-500/20 border border-cyan-500/30">
                  <BookOpen className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">Workflow Testing Guide</h2>
                  <p className="text-sm text-slate-400">Pure Taskade - No External Services Required</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>
            </div>

            {/* Quick Links Bar */}
            <div className="px-6 py-4 bg-white/5 border-b border-white/10">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm text-slate-400 mr-2">Quick Links:</span>
                <a
                  href="https://www.taskade.com/d/ACuwFdiVnTyknrmj"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/30 transition-all text-sm"
                >
                  <CheckCircle2 className="w-3 h-3" />
                  Intake Project
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="https://www.taskade.com/d/BAweoikS7a1pRZYk"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-green-500/20 border border-green-500/30 text-green-300 hover:bg-green-500/30 transition-all text-sm"
                >
                  <AlertCircle className="w-3 h-3" />
                  Analytics Project
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="https://www.taskade.com/flows"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-purple-500/20 border border-purple-500/30 text-purple-300 hover:bg-purple-500/30 transition-all text-sm"
                >
                  <Zap className="w-3 h-3" />
                  Workflows
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="prose prose-invert prose-cyan max-w-none">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ children }) => (
                      <h1 className="text-3xl font-bold text-white mb-4 flex items-center gap-3">
                        {children}
                      </h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="text-2xl font-bold text-white mt-8 mb-4 pb-2 border-b border-white/10">
                        {children}
                      </h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="text-xl font-semibold text-cyan-400 mt-6 mb-3">
                        {children}
                      </h3>
                    ),
                    h4: ({ children }) => (
                      <h4 className="text-lg font-semibold text-slate-300 mt-4 mb-2">
                        {children}
                      </h4>
                    ),
                    p: ({ children }) => (
                      <p className="text-slate-300 leading-relaxed mb-4">
                        {children}
                      </p>
                    ),
                    ul: ({ children }) => (
                      <ul className="list-disc list-inside space-y-2 text-slate-300 mb-4">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="list-decimal list-inside space-y-2 text-slate-300 mb-4">
                        {children}
                      </ol>
                    ),
                    li: ({ children }) => (
                      <li className="text-slate-300">
                        {children}
                      </li>
                    ),
                    code: ({ children, className }) => {
                      const isInline = !className;
                      if (isInline) {
                        return (
                          <code className="px-2 py-1 rounded bg-cyan-500/20 text-cyan-300 text-sm font-mono">
                            {children}
                          </code>
                        );
                      }
                      return (
                        <code className={`${className} block p-4 rounded-xl bg-slate-950 border border-white/10 text-sm overflow-x-auto`}>
                          {children}
                        </code>
                      );
                    },
                    pre: ({ children }) => (
                      <pre className="mb-4 overflow-hidden rounded-xl">
                        {children}
                      </pre>
                    ),
                    table: ({ children }) => (
                      <div className="overflow-x-auto mb-6">
                        <table className="w-full border-collapse">
                          {children}
                        </table>
                      </div>
                    ),
                    thead: ({ children }) => (
                      <thead className="bg-white/5">
                        {children}
                      </thead>
                    ),
                    th: ({ children }) => (
                      <th className="px-4 py-3 text-left text-sm font-semibold text-cyan-400 border border-white/10">
                        {children}
                      </th>
                    ),
                    td: ({ children }) => (
                      <td className="px-4 py-3 text-sm text-slate-300 border border-white/10">
                        {children}
                      </td>
                    ),
                    a: ({ href, children }) => (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-400 hover:text-cyan-300 underline inline-flex items-center gap-1"
                      >
                        {children}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ),
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-cyan-500 pl-4 py-2 my-4 bg-cyan-500/10 rounded-r-lg">
                        {children}
                      </blockquote>
                    ),
                    hr: () => (
                      <hr className="my-8 border-white/10" />
                    ),
                  }}
                >
                  {GUIDE_CONTENT}
                </ReactMarkdown>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-white/10 bg-white/5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">
                  💡 <strong>Pro Tip:</strong> Open Taskade in another tab to see live results!
                </p>
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
                >
                  Got it, thanks!
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}
