function get(key){
    return JSON.parse(localStorage.getItem(key)) || [];
}

function set(key,value){
    localStorage.setItem(key, JSON.stringify(value));
}

/* ---------------- THEME ---------------- */

function toggleTheme(){
    document.body.classList.toggle("light");

    localStorage.setItem(
        "theme",
        document.body.classList.contains("light")
        ? "light"
        : "dark"
    );
}

(function loadTheme(){
    if(localStorage.getItem("theme")==="light"){
        document.body.classList.add("light");
    }
})();

/* ---------------- DASHBOARD STATS ---------------- */

function loadStats(){

    // SCHOOL
    const classes = get("classes");
    const assignments = get("assignments");

    document.getElementById("schoolStats").innerText =
    `Classes: ${classes.length} | Assignments: ${assignments.length}`;

    // PRODUCTIVITY
    const todos = get("todos");
    const habits = get("habits");

    document.getElementById("prodStats").innerText =
    `Tasks: ${todos.length} | Habits: ${habits.length}`;

    // NOTES
    const notes = get("notes");

    document.getElementById("noteStats").innerText =
    `Notes: ${notes.length}`;

    // FINANCE
    const income = get("income");
    const expenses = get("expenses");

    let totalIncome = income.reduce((a,b)=>a+b.amount,0);
    let totalExpense = expenses.reduce((a,b)=>a+b.amount,0);

    document.getElementById("financeStats").innerText =
    `Income: ₱${totalIncome} | Expense: ₱${totalExpense}`;

    // CREATOR
    const ideas = get("ideas");
    const uploads = get("uploads");

    document.getElementById("creatorStats").innerText =
    `Ideas: ${ideas.length} | Uploads: ${uploads.length}`;
}

loadStats();

/* ---------------- BACKUP SYSTEM ---------------- */

function exportData(){

    const data = {
        classes: get("classes"),
        assignments: get("assignments"),
        exams: get("exams"),

        todos: get("todos"),
        habits: get("habits"),

        notes: get("notes"),

        income: get("income"),
        expenses: get("expenses"),

        ideas: get("ideas"),
        hooks: get("hooks"),
        uploads: get("uploads"),
        earnings: get("earnings")
    };

    const blob = new Blob(
        [JSON.stringify(data,null,2)],
        {type:"application/json"}
    );

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "lifeos-backup.json";
    a.click();

    URL.revokeObjectURL(url);
}

function importData(event){

    const file = event.target.files[0];

    const reader = new FileReader();

    reader.onload = function(e){

        const data = JSON.parse(e.target.result);

        Object.keys(data).forEach(key=>{
            localStorage.setItem(
                key,
                JSON.stringify(data[key])
            );
        });

        alert("Data Restored!");

        location.reload();
    };

    reader.readAsText(file);
}

function globalSearch(){

    const query =
    document.getElementById("globalSearch").value.toLowerCase();

    const results =
    document.getElementById("searchResults");

    if(query.trim()===""){
        results.innerHTML="";
        return;
    }

    let data = {
        notes: JSON.parse(localStorage.getItem("notes")) || [],
        todos: JSON.parse(localStorage.getItem("todos")) || [],
        ideas: JSON.parse(localStorage.getItem("ideas")) || []
    };

    let output = [];

    data.notes.forEach(n=>{
        if(n.title.toLowerCase().includes(query) ||
           n.content.toLowerCase().includes(query)){
            output.push("📝 Note: " + n.title);
        }
    });

    data.todos.forEach(t=>{
        if(t.text.toLowerCase().includes(query)){
            output.push("✅ Task: " + t.text);
        }
    });

    data.ideas.forEach(i=>{
        if(i.toLowerCase().includes(query)){
            output.push("📱 Idea: " + i);
        }
    });

    results.innerHTML =
    output.length
    ? output.map(r=>`<p>${r}</p>`).join("")
    : "<p>No results found</p>";
}

function notify(title, message){

    if(Notification.permission !== "granted"){
        Notification.requestPermission();
    }

    new Notification(title, {
        body: message
    });
}

function checkReminders(){

    const tasks =
    JSON.parse(localStorage.getItem("todos")) || [];

    const pending = tasks.filter(t=>!t.done).length;

    if(pending > 5){
        notify("LifeOS Reminder", "You have many pending tasks");
    }
}

setInterval(checkReminders, 60000);

if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js");
}

function loadAnalytics(){

    const todos = JSON.parse(localStorage.getItem("todos")) || [];
    const habits = JSON.parse(localStorage.getItem("habits")) || [];
    const notes = JSON.parse(localStorage.getItem("notes")) || [];

    const income = JSON.parse(localStorage.getItem("income")) || [];
    const expenses = JSON.parse(localStorage.getItem("expenses")) || [];

    const completed = todos.filter(t=>t.done).length;

    const balance =
        income.reduce((a,b)=>a+b.amount,0)
        -
        expenses.reduce((a,b)=>a+b.amount,0);

    document.getElementById("analytics").innerText =
        `Tasks Done: ${completed} | Notes: ${notes.length} | Balance: ₱${balance}`;
}

loadAnalytics();

function smartSuggestions(){

    const todos =
    JSON.parse(localStorage.getItem("todos")) || [];

    const habits =
    JSON.parse(localStorage.getItem("habits")) || [];

    let suggestions = [];

    if(todos.filter(t=>!t.done).length > 5){
        suggestions.push("⚠️ You have too many pending tasks");
    }

    if(habits.length < 3){
        suggestions.push("🔥 Add more habits for consistency");
    }

    if(suggestions.length){
        console.log("LifeOS Tips:", suggestions);
    }
}

setInterval(smartSuggestions, 60000);

async function askAI(){

    const prompt =
    document.getElementById("prompt").value;

    const output =
    document.getElementById("response");

    output.innerText = "Thinking... 🤖";

    try {

        const res = await fetch("/.netlify/functions/ai", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ prompt })
        });

        const text = await res.text();
        const data = JSON.parse(text);

        if(data.error){
            throw new Error(data.error);
        }

        output.innerText = data.reply;

    } catch (err) {

        output.innerText =
        "❌ AI Error: " + err.message;
    }
}

