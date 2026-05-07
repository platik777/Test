export function validateForm(form) {
    const userName = form.querySelector('#userName');
    const userEmail = form.querySelector('#userEmail');
    const rating = form.querySelector('#rating');
    const comment = form.querySelector('#comment');

    let isValid = true;

    if (!userName.checkValidity()) {
        showError(userName, 'Имя должно содержать от 2 до 50 символов');
        isValid = false;
    }

    if (!userEmail.checkValidity()) {
        showError(userEmail, 'Введите корректный email адрес');
        isValid = false;
    }

    if (!rating.checkValidity()) {
        showError(rating, 'Выберите оценку');
        isValid = false;
    }

    if (!comment.checkValidity()) {
        showError(comment, 'Отзыв должен содержать от 10 до 1000 символов');
        isValid = false;
    }

    return isValid;
}

function showError(input, message) {
    const existingError = input.parentNode.querySelector('.error-message');
    if (existingError) existingError.remove();

    input.style.borderColor = '#e74c3c';
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.style.color = '#e74c3c';
    errorElement.style.fontSize = '0.8rem';
    errorElement.style.marginTop = '5px';
    errorElement.textContent = message;
    input.parentNode.appendChild(errorElement);
}