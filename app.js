// DOM Traversal Methods
// querySelector(...) - finds first thing matching an ID, classname, or label
// the document.querySelector(...) searches through the entire page
// element.querySelector(...) - looks inside 1 element
// closest(...) - starts from clicked element and moves upward until it finds a matching parernt
// contains(...) - checks whether one element is inside one another
// nextElementSibling(...) - 
// form.elements[...] - 

// Other methods
// trim() - removes spaces from the beginning to the end, space between strings remains 
// textContent gets the text inside the element

// Event listeners in javascript
// .addEventListener(eventTag, function_to_call) 
// some event tags - "click", "keydown", "input", 
// the function has to take in an event 

// methods for data persistance
// local storage - survives refreshes and browser restarts until cleared for: keeping a user signed in 
// session storage - lasts until a refresh which clears the data when you close the tab for: keeping a form draft in one tab
// cookies - lasts depending on how they're set (automatically is sent to the server on matching requests) for: saving preferences or app data in the browser  

// localStorage mainly uses a key and a string -> JSON.stringify turns a json obj to a string
// we will be using localStorage because this is mainly a single user application

const job1 = document.querySelector("#job1"); 

const applicationList = document.querySelector("#applications-list");

const job2 = document.querySelector("#job2");
const job3 = document.querySelector("#job3");

const jobList = [job1, job2, job3];

let jobs = []

for (let i = 0; i < jobList.length; i++){
    const obj = {"Company" : jobList[i].querySelector(".company").textContent.trim(), 
                "Role" : jobList[i].querySelector(".role").textContent.trim(),
                "Status": jobList[i].querySelector(".status").textContent.trim()
    };
    jobs.push(obj);
}

// Restore the saved jobs, or keep the starter jobs already in the HTML.
const savedJobs = localStorage.getItem("internshipJobs");
let hasSavedJobs = false;
if (savedJobs !== null){
    try {
        const parsedJobs = JSON.parse(savedJobs);
        if (Array.isArray(parsedJobs)){
            jobs = parsedJobs;
            hasSavedJobs = true;
        }
    } catch {
        // Ignore invalid saved data and use the starter jobs from the HTML.
    }
}

function saveJobs(){
    localStorage.setItem("internshipJobs", JSON.stringify(jobs));
}

applicationList.addEventListener("click", deleteJob);

// input: an event
// output: N/A

function deleteJob(event){
    const deleteButton = event.target.closest(".delete"); // starts at html element user clicked and looks upward for the css class .delete
    if (!deleteButton || !applicationList.contains(deleteButton)){
        return;
    }
    const row = deleteButton.closest(".jobsDiv");
    const company = row.querySelector(".company").textContent.trim();
    const role = row.querySelector(".role").textContent.trim();
    const status = row.querySelector(".status").textContent.trim();

    // findIndex checks each job and returns the index of the first one whose company, role, and status match the values read from the row
    const jobIndex = jobs.findIndex((job) => 
        job.Company === company && job.Role === role && job.Status === status
    );
    

    // === -1 => no match found, and this condition means if a match was found
    if (jobIndex !== -1){
        jobs.splice(jobIndex, 1); // removes one item from the jobs array at that index
        saveJobs();
    }

    // saves the <hr> line after deleting the job
    const separator = row.nextElementSibling;
    row.remove();

    if (separator.tagName === "HR"){
        separator.remove()
    } else {
        return;
    }
}



// outputs arr of jobs json obj

// input: job obj with Company, Role, and Status properties
// Output: result is a new role in the applications list showing the three values
// undefined return value (e.g. renderJobs(render[0]) takes the first job from arr and display it )

const ids = new Set();

function renderJobs(job){
    const list = document.querySelector("#applications-list"); // add it to the html
    const row = document.createElement("div");
    row.classList.add('jobsDiv');
    
    let num = Math.round(10000 * Math.random());

    if (ids.size == 0){
        ids.add(num);
        row.id = String(num);
    } else{
        while(ids.has(num)){
            num = Math.round(10000 * Math.random());
        }
        row.id = String(num);
        ids.add(num);   
    }

    const companyAndRoleDiv = document.createElement("div");

    const company = document.createElement("p");
    company.textContent = job["Company"];
    company.classList.add('company');
    
    const role = document.createElement("p");
    role.textContent = job["Role"];
    role.classList.add('role');

    companyAndRoleDiv.append(company, role);

    const statusAndButton = document.createElement("div");

    const status = document.createElement("p");
    status.textContent = job["Status"];
    status.classList.add('status');

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.classList.add('delete');

    row.append(companyAndRoleDiv, status, deleteButton)

    statusAndButton.append(status,deleteButton);

    const horizontalRule = document.createElement("hr");

    row.append(companyAndRoleDiv, statusAndButton);
    list.append(row, horizontalRule);
}

if (hasSavedJobs){
    applicationList.innerHTML = "";
    for (const job of jobs){
        renderJobs(job);
    }
}

const button = document.getElementById("")


const form = document.querySelector("form");

// input - takes in event obj, browser passes it when the form is submitted 
// output - N/A 
function handleSubmit(event){
    event.preventDefault(); // keeps the page from reloading
    const company = event.currentTarget.elements["Company"].value.trim();
    const role = event.currentTarget.elements["Role"].value.trim();
    if (company == "" || role == ""){
        throw new Error("fill in a company or a role");
    }
    const status = event.currentTarget.elements["Status"].value.trim();
    // event.currentTarget - is the <form> where I attached submit listener, this gets the form and reads the Company, Role and Status
    // .elements["Company"] finds the input with name="company"
    // .values reads value user typed and trim() removes spaces from the beginning to the end 

    const newJob = {
        "Company" : company,
        "Role" : role,
        "Status" : status
    }

    jobs.push(newJob);
    renderJobs(newJob);
    saveJobs();
    form.reset(); // clears Company and Role and returns Status to default
}

form.addEventListener("submit", handleSubmit); // tells browser when the form is submitted, run the handleSubmit function

// input: a change event

function filterHandler(event){
    const selectedStatus = event.target.value;
    let filteredJobs = [];

    if (selectedStatus === "all"){
        filteredJobs = jobs;
    } else if (selectedStatus === "Applied"){
        filteredJobs = jobs.filter((job) => job.Status === "Applied");
    } else if (selectedStatus === "Interviewing"){
        filteredJobs = jobs.filter((job) => job.Status === "Interviewing");
    } else if (selectedStatus === "Offer"){
        filteredJobs = jobs.filter((job) => job.Status === "Offer");
    } else if (selectedStatus === "Rejected"){
        filteredJobs = jobs.filter((job) => job.Status === "Rejected");
    } else {
        return;
    }

    applicationList.innerHTML = "";
    
    for (const job of filteredJobs){
        renderJobs(job);
    }
}


const filterSelect = document.querySelector("#status-filter");

filterSelect.addEventListener("change", filterHandler);
