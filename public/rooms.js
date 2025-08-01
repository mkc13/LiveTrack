document.addEventListener('DOMContentLoaded', () => {
    const socket = io(); 

    const createRoomBtn = document.getElementById('createRoom');
    const joinRoomBtn = document.getElementById('joinRoom');
    const roomKeyInput = document.getElementById('roomKey');

    // Function to show flash messages
    function showFlashMessage(message, duration = 5000) {
        const flashMessageDiv = document.getElementById('flashMessage');
        flashMessageDiv.textContent = message;
        flashMessageDiv.style.display = 'block';

        // Hide the flash message after a certain duration
        setTimeout(() => {
            flashMessageDiv.style.display = 'none';
        }, duration);
    }

    // Handle create room
    createRoomBtn.addEventListener('click', () => {
        socket.emit('createRoom', (roomKey) => {
            // Create a dark background overlay for the modal
            const overlay = document.createElement('div');
            overlay.style.position = 'fixed';
            overlay.style.top = '0';
            overlay.style.left = '0';
            overlay.style.width = '100%';
            overlay.style.height = '100%';
            overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
            overlay.style.zIndex = '1000';
            overlay.style.display = 'flex';
            overlay.style.alignItems = 'center';
            overlay.style.justifyContent = 'center';
    
            // Create a modal window for displaying the room key
            const modal = document.createElement('div');
            modal.style.backgroundColor = '#1e1e1e';
            modal.style.color = '#fff';
            modal.style.padding = '30px';
            modal.style.borderRadius = '12px';
            modal.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.2)';
            modal.style.textAlign = 'center';
            modal.style.width = '300px';
    
            // Add room key display
            const roomKeyDisplay = document.createElement('h2');
            roomKeyDisplay.textContent = `Room Key: ${roomKey}`;
            roomKeyDisplay.style.marginBottom = '20px';
            roomKeyDisplay.style.color = '#0dcaf0'; // Highlight the room key with a nice color
            modal.appendChild(roomKeyDisplay);
    
            // Add "Copy to Clipboard" button
            const copyButton = document.createElement('button');
            copyButton.textContent = 'Copy to Clipboard';
            copyButton.className = 'modal-button'; // Use CSS class for styling
            copyButton.onclick = () => {
                navigator.clipboard.writeText(roomKey).then(() => {
                    alert('Room key copied to clipboard!');
                }).catch(err => {
                    console.error('Failed to copy room key: ', err);
                });
            };
            modal.appendChild(copyButton);
    
            // Add "Enter Room" button
            const enterRoomButton = document.createElement('button');
            enterRoomButton.textContent = 'Enter Room';
            enterRoomButton.className = 'modal-button'; // Use CSS class for styling
            enterRoomButton.onclick = () => {
                window.location.href = `/maps/${roomKey}`;
            };
            modal.appendChild(enterRoomButton);
    
            // Add a close button to the modal
            const closeButton = document.createElement('span');
            closeButton.textContent = '✖';
            closeButton.style.position = 'absolute';
            closeButton.style.top = '10px';
            closeButton.style.right = '15px';
            closeButton.style.cursor = 'pointer';
            closeButton.style.color = '#ffffff';
            closeButton.style.fontSize = '18px';
            closeButton.onclick = () => {
                document.body.removeChild(overlay);
            };
            modal.appendChild(closeButton);
    
            // Append the modal to the overlay
            overlay.appendChild(modal);
    
            // Append the overlay to the body
            document.body.appendChild(overlay);
    
            // Show flash message
            showFlashMessage(`Room created! Room Key: ${roomKey}`, 5000);
            console.log(`Redirecting to /maps/${roomKey}`); // Debugging log
        });
    });
    

    // Handle join room
    joinRoomBtn.addEventListener('click', () => {
        const roomKey = roomKeyInput.value;
        if (roomKey) {
            socket.emit('joinRoom', roomKey, (success) => {
                if (success) {
                    window.location.href = `/maps/${roomKey}`; // Redirect to chat room if joined successfully
                } else {
                    showFlashMessage('Invalid Room Key! Please try again.') ; // Show error message
                }
            });
        } else {
            showFlashMessage('Please enter a Room Key.'); // Show error message if room key is empty
        }
    });
});