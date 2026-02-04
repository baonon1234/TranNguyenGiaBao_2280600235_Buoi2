//HTTP request get,get/id,post,put/id, delete/id (soft delete)

// Get max ID from posts
async function getMaxPostId() {
    try {
        let res = await fetch('http://localhost:3000/posts');
        let posts = await res.json();
        if (posts.length === 0) return 0;
        let maxId = Math.max(...posts.map(p => parseInt(p.id)));
        return maxId || 0;
    } catch (error) {
        console.log(error);
        return 0;
    }
}

// Get max ID from comments
async function getMaxCommentId() {
    try {
        let res = await fetch('http://localhost:3000/comments');
        let comments = await res.json();
        if (comments.length === 0) return 0;
        let maxId = Math.max(...comments.map(c => parseInt(c.id)));
        return maxId || 0;
    } catch (error) {
        console.log(error);
        return 0;
    }
}

// Load posts with soft delete support
async function LoadData() {
    try {
        let res = await fetch('http://localhost:3000/posts');
        let posts = await res.json()
        let body = document.getElementById("table-body");
        body.innerHTML = "";
        for (const post of posts) {
            let rowClass = post.isDeleted ? "deleted-row" : "";
            let strikethrough = post.isDeleted ? "text-decoration: line-through;" : "";
            body.innerHTML += `<tr class="${rowClass}" style="${strikethrough}">
                <td>${post.id}</td>
                <td>${post.title}</td>
                <td>${post.views}</td>
                <td>
                    <input type='submit' value='delete' onclick='Delete(${post.id})' />
                    <input type='submit' value='edit' onclick='EditPost(${post.id})' />
                    <input type='submit' value='comments' onclick='LoadComments(${post.id})' />
                </td>
            </tr>`
        }
        return false;
    } catch (error) {
        console.log(error);
    }
}

// Save or update post with auto-increment ID
async function Save() {
    let id = document.getElementById("id_txt").value;
    let title = document.getElementById("title_txt").value;
    let views = document.getElementById("view_txt").value;
    
    // Generate new ID if not provided
    if (!id || id === "") {
        let maxId = await getMaxPostId();
        id = String(maxId + 1);
    }
    
    let getItem = await fetch("http://localhost:3000/posts/" + id);
    if (getItem.ok) {
        // Update existing post
        let res = await fetch('http://localhost:3000/posts/' + id,
            {
                method: 'PUT',
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(
                    {
                        title: title,
                        views: views,
                        isDeleted: false
                    }
                )
            })
        if (res.ok) {
            console.log("edit du lieu thanh cong");
        }
    } else {
        // Create new post
        let res = await fetch('http://localhost:3000/posts',
            {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(
                    {
                        id: id,
                        title: title,
                        views: views,
                        isDeleted: false
                    }
                )
            })
        if (res.ok) {
            console.log("them du lieu thanh cong");
        }
    }
    
    // Clear form
    document.getElementById("id_txt").value = "";
    document.getElementById("title_txt").value = "";
    document.getElementById("view_txt").value = "";
    
    LoadData();
}

// Edit post - load data into form
async function EditPost(id) {
    try {
        let res = await fetch('http://localhost:3000/posts/' + id);
        let post = await res.json();
        document.getElementById("id_txt").value = post.id;
        document.getElementById("title_txt").value = post.title;
        document.getElementById("view_txt").value = post.views;
    } catch (error) {
        console.log(error);
    }
}

// Soft delete - set isDeleted to true
async function Delete(id) {
    try {
        let res = await fetch('http://localhost:3000/posts/' + id, {
            method: 'PATCH',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                isDeleted: true
            })
        });
        if (res.ok) {
            console.log("xoa mem thanh cong");
        }
        LoadData();
    } catch (error) {
        console.log(error);
    }
}

// COMMENTS FUNCTIONS

// Load comments for a post
async function LoadComments(postId) {
    try {
        let res = await fetch('http://localhost:3000/comments?postId=' + postId);
        let comments = await res.json();
        let commentBody = document.getElementById("comments-body");
        if (!commentBody) {
            console.log("comments-body not found");
            return;
        }
        commentBody.innerHTML = "";
        commentBody.innerHTML = `<h3>Comments for Post ${postId}</h3>`;
        for (const comment of comments) {
            if (!comment.isDeleted) {
                commentBody.innerHTML += `<div style="border: 1px solid #ccc; padding: 10px; margin: 5px 0;">
                    <p><strong>ID: ${comment.id}</strong></p>
                    <p>${comment.text}</p>
                    <input type='submit' value='edit' onclick='EditComment(${comment.id})' />
                    <input type='submit' value='delete' onclick='DeleteComment(${comment.id})' />
                </div>`;
            }
        }
        // Show add comment form
        commentBody.innerHTML += `<div style="border: 1px solid #ddd; padding: 10px; margin: 10px 0;">
            <h4>Add New Comment</h4>
            <textarea id="comment_text" placeholder="Comment text" style="width: 100%; height: 80px;"></textarea>
            <br/>
            <input type='submit' value='Add Comment' onclick='SaveComment(${postId})' />
            <input type='submit' value='Close' onclick='CloseComments()' />
        </div>`;
        document.getElementById("posts-section").style.display = "none";
        document.getElementById("comments-section").style.display = "block";
    } catch (error) {
        console.log(error);
    }
}

// Save new comment
async function SaveComment(postId) {
    try {
        let text = document.getElementById("comment_text").value;
        if (!text) {
            alert("Please enter comment text");
            return;
        }
        
        let maxId = await getMaxCommentId();
        let newId = String(maxId + 1);
        
        let res = await fetch('http://localhost:3000/comments',
            {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(
                    {
                        id: newId,
                        text: text,
                        postId: String(postId),
                        isDeleted: false
                    }
                )
            })
        if (res.ok) {
            console.log("them comment thanh cong");
            document.getElementById("comment_text").value = "";
            LoadComments(postId);
        }
    } catch (error) {
        console.log(error);
    }
}

// Edit comment - load into form
async function EditComment(commentId) {
    try {
        let res = await fetch('http://localhost:3000/comments/' + commentId);
        let comment = await res.json();
        document.getElementById("comment_text").value = comment.text;
        // Store current comment ID for update
        document.getElementById("comment_text").dataset.commentId = commentId;
        document.getElementById("comment_text").dataset.postId = comment.postId;
    } catch (error) {
        console.log(error);
    }
}

// Soft delete comment
async function DeleteComment(commentId) {
    try {
        let res = await fetch('http://localhost:3000/comments/' + commentId, {
            method: 'PATCH',
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                isDeleted: true
            })
        });
        if (res.ok) {
            console.log("xoa comment thanh cong");
            // Reload comments for current post
            let postId = document.getElementById("comment_text").dataset.postId;
            LoadComments(postId);
        }
    } catch (error) {
        console.log(error);
    }
}

// Close comments and go back to posts
async function CloseComments() {
    document.getElementById("posts-section").style.display = "block";
    document.getElementById("comments-section").style.display = "none";
    LoadData();
}

LoadData();
