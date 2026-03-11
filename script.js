// add the event listener and grab the repo results
const btn = document.querySelector("button");
const results = document.querySelector("#repo-results");

// helper functions to let both listens 
btn.addEventListener("click", function(event){
    // make sure our fetch goes through
    event.preventDefault();
    // grab the entered username and make sure a name was entered
    const username = document.getElementById("username");
    // call the function
    search(username.value.trim());
});

// on load my 10 latest repos
document.addEventListener("DOMContentLoaded", function(event){
    search("legobman");
});

/** @function search */
// function to search github for up to 10 repos of the entered username
function search(username){
    // reset the results
    results.replaceChildren();
    if(username === ""){
        const emessage = document.createElement("p");
        emessage.textContent = "Please enter a username";
        results.appendChild(emessage);
        return;
    }
    // do the fetch
    fetch("https://api.github.com/users/" + username + "/repos?sort=updated&per_page=10")
        // check if the user exists
        .then(function (response) {
            if (!response.ok) {
                throw new Error("User not found");
            }
            return response.json();
        })
        // the main body of the function
        .then(function (repos){  
            // error check if there are no repos
            if(repos.length === 0){
                const emessage = document.createElement("p");
                emessage.textContent = "This user had no repositories.";
                results.appendChild(emessage);
                return;
            }
            // for each repo that was fetched
            repos.forEach(function (repo){
                // fetch the languages from each repo
                fetch(repo.languages_url)
                    .then (function (response){
                        return response.json();
                    })
                    .then(function(data){
                        // create an array for the language, the div for each repo, and give it the right class
                        const language_list = Object.keys(data);
                        const repo_container = document.createElement("div");
                        repo_container.classList.add("repo");

                        // create the title of the repo
                        const repo_name = document.createElement("h2");
                        const repo_link = document.createElement("a");
                        repo_link.href = repo.html_url;
                        repo_link.target = "_blank";
                        // get the icon and append it to the link
                        const github_icon = document.createElement("i");
                        github_icon.classList.add("fa-brands", "fa-github");
                        const repo_title = document.createTextNode(" " + repo.name);
                        repo_link.appendChild(github_icon);
                        repo_link.appendChild(repo_title);
                        repo_name.appendChild(repo_link);

                        // create the description
                        const description = document.createElement("p");
                        if(repo.description === null){
                            description.textContent = "No Description"
                        } else {
                            description.textContent = repo.description;
                        }
                        
                        // create the creation date
                        const created = document.createElement("p");
                        created.textContent = "Created: " + new Date(repo.created_at).toLocaleDateString();

                        // create the last update date
                        const updated = document.createElement("p");
                        updated.textContent = "Updated: " + new Date(repo.updated_at).toLocaleDateString();
                        
                        // create the line of languages
                        const languages = document.createElement("p");
                        languages.textContent = "Languages: ";
                        for(let i = 0; i < language_list.length; i++){
                            languages.textContent += language_list[i];
                            if(i < (language_list.length - 1)){
                                languages.textContent += ", ";
                            }
                        }

                        // create the number of watchers
                        const watchers = document.createElement("p");
                        watchers.textContent = "Watchers: " + repo.watchers_count;

                        // add each element to the repo div
                        repo_container.appendChild(repo_name);
                        repo_container.appendChild(description);
                        repo_container.appendChild(created);
                        repo_container.appendChild(updated);
                        repo_container.appendChild(languages);
                        repo_container.appendChild(watchers);

                        // add each repo to the results div
                        results.appendChild(repo_container);
                    })
            })
        })
        // in case of an error, output to the results div
        .catch(function (error){
            const emessage = document.createElement("p");
            emessage.textContent = error.message;
            results.appendChild(emessage);
        })
}
