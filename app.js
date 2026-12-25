// Javascript Review/Notes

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
// Event - an action or occurance that happens in the browser 
// .addEventListener(eventTag, function_to_call) 
// some event tags - "click", "keydown", "input", 
// the function has to take in an event 

// methods for data persistance
// local storage - survives refreshes and browser restarts until cleared for: keeping a user signed in 
// session storage - lasts until a refresh which clears the data when you close the tab for: keeping a form draft in one tab
// cookies - lasts depending on how they're set (automatically is sent to the server on matching requests) for: saving preferences or app data in the browser  

// localStorage mainly uses a key and a string -> JSON.stringify turns a json obj to a string
// we will be using localStorage because this is mainly a single user application

// Arrow functions can be a little unintuitive, so I am using regular function declarations

const applicationList = document.querySelector("#applications-list");

let jobs = [];

// Restore the saved jobs, or keep the starter jobs already in the HTML.

const savedJobs = localStorage.getItem("internshipJobs");
let hasSavedJobs = false;
if (savedJobs !== null){
    try {
        const parsedJobs = JSON.parse(savedJobs); // outputs arr/obj *most likely an Array
        if (Array.isArray(parsedJobs)){
            jobs = parsedJobs;
            hasSavedJobs = true;
        }
    } catch {
        // Ignore invalid saved data and use the starter jobs from the HTML.
    }
}

// input: None
// output: None
// Purpose: adds the key and string of jobs 

function saveJobs(){
    localStorage.setItem("internshipJobs", JSON.stringify(jobs));
}

applicationList.addEventListener("click", deleteJob);

// input: an event, 
// output: N/A
// finds delete button from the event user clicked -> checks if deletebutton is present -> finds associated row with delete button -> get its other attributes (Company, Role, and Status)
// -> get the index by findIndex (checks each job from Jobs and see if there are any matches) -> if found (not -1 output) -> remove that item from list, and add array to local storage -> remove it from the browser
// -> include separator implementation -> after the div element there will be a hr separator element, we will remove that

function deleteJob(event){
    const deleteButton = event.target.closest(".delete"); // starts at html element user clicked and looks upward for the css class .delete
    if (!deleteButton || !applicationList.contains(deleteButton)){
        return;
    }
    const row = deleteButton.closest(".jobsDiv");
    const company = row.querySelector(".company").textContent.trim();
    const role = row.querySelector(".role").textContent.trim();
    const status = row.querySelector(".status").textContent.trim();

    const jobIndex = jobs.findIndex((job) => 
        job.Company === company && job.Role === role && job.Status === status
    );
    
    if (jobIndex !== -1){
        jobs.splice(jobIndex, 1); 
        saveJobs();
    }

    const separator = row.nextElementSibling;
    row.remove();

    if (separator.tagName === "HR"){
        separator.remove()
    } else {
        return;
    }
}

// Input: Nothing
// Output: returns a random number from 1 to 100000

const ids = new Set();

function getJobId(){
    let num = Math.round(10000 * Math.random());

    while(ids.has(num)){
        num = Math.random(10000 * Math.random());
    }

    ids.add(num);
    return num;
}


// outputs arr of jobs json obj

// input: job obj with Company, Role, and Status keys
// Output: result is a new role in the applications list showing the three values
// gets the applications-list element, creates a new job application (gets all the elements and slaps info from new job to it), and renders it to screen 
// localStorage component, calls haveSavedJobs(), clears entire ApplicationList DOM, loops through jobs lists and renders the new list 

function renderJobs(job){
    const list = document.querySelector("#applications-list");
    const row = document.createElement("div");
    row.classList.add('jobsDiv');
    
    row.id = String(getJobId());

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

const form = document.querySelector("form");

// event.currentTarget - is the <form> where I attached submit listener, this gets the form and reads the Company, Role and Status
// .elements["Company"] finds the input with name="company"
// .values reads value user typed and trim() removes spaces from the beginning to the end 

// input - takes in event obj, browser passes it when the form is submitted 
// output - N/A 
// first line prevents form refresh upon submission, get company, role and status with some checks with currentTaget.elements
// defined a new obj using the form outputs and added to job list, render the new application list, and save new list to localStorage, 
// and finally reseted the form 

function handleSubmit(event){
    event.preventDefault(); // keeps the page from reloading after submitting a form
    const company = event.currentTarget.elements["Company"].value.trim();
    const role = event.currentTarget.elements["Role"].value.trim();
    if (company == "" || role == ""){
        throw new Error("Please fill in a Company or a Role or both!!");
    }
    const status = event.currentTarget.elements["Status"].value.trim();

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

// input: an event
// output: N/A
// gets the selected status event value, init new application-list to render, and based on condition, display the relevant job list else do nothing
// clear application list since we are rendering a new application-list, and then render the new application list 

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