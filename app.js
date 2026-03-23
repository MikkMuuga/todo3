const API_URL = "https://demo2.z-bit.ee/tasks";
const API_TOKEN = "GFhH4StNaSBj_p6vn7wS1tVaM8I6VNUT"; 

let todos = JSON.parse(localStorage.getItem('api_todos')) || [];

const headers = {
    "Authorization": `Bearer ${API_TOKEN}`,
    "Content-Type": "application/json",
    "Accept": "application/json"
};

async function createTodo() {
    const input = document.getElementById('todoInput');
    if (!input.value.trim()) return;

    const response = await fetch(API_URL, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify({ title: input.value, desc: "New Task" })
    });
    
    const serverTask = await response.json();

    todos.push({ 
        text: serverTask.title, 
        completed: false, 
        id: serverTask.id 
    });
    
    input.value = '';
    saveAndRender();
}

async function editTodo(index) {
    const todo = todos[index];
    const newText = prompt("Edit task:", todo.text);
    
    if (newText && newText.trim() !== "") {
        try {
            const response = await fetch(`${API_URL}/${todo.id}`, {
                method: 'PUT', 
                headers: headers,
                body: JSON.stringify({ 
                    title: newText,
                    desc: "Updated",
                    marked_as_done: todo.completed
                })
            });

            if (response.ok) {
                todos[index].text = newText;
                saveAndRender();
                console.log("Edit successful using PUT!");
            } else {
                console.error("Server rejected PUT request");
            }
        } catch (error) {
            console.error("Network error:", error);
        }
    }
}


async function toggleTodo(index) {
    const todo = todos[index];
    const newStatus = !todo.completed;

    await fetch(`${API_URL}/${todo.id}`, {
        method: 'PUT',
        headers: headers,
        body: JSON.stringify({ marked_as_done: newStatus })
    });

    todos[index].completed = newStatus;
    saveAndRender();
}

async function deleteTodo(index) {
    const todo = todos[index];
    
    await fetch(`${API_URL}/${todo.id}`, {
        method: 'DELETE',
        headers: headers
    });

    todos.splice(index, 1);
    saveAndRender();
}

function saveAndRender() {
    localStorage.setItem('api_todos', JSON.stringify(todos));
    const list = document.getElementById('todoList');
    list.innerHTML = '';
    
    todos.forEach((todo, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <input type="checkbox" ${todo.completed ? 'checked' : ''} onclick="toggleTodo(${index})">
            <span class="task-text ${todo.completed ? 'completed' : ''}" onclick="editTodo(${index})">
                ${todo.text}
            </span>
            <button class="del-btn" onclick="deleteTodo(${index})">Delete</button>
        `;
        list.appendChild(li);
    });
}

saveAndRender();