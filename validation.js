const form = document.getElementById('form')
const fname_input = document.getElementById('fname-input')
const email_input = document.getElementById('email-input')
const password_input = document.getElementById('password-input')
const repeat_password_input = document.getElementById('repeat-password-input')
const error_message = document.getElementById('error-message')

form.addEventListener('submit', (e) =>{
//e.preventDefault()

let errors = []

if(fname_input){
    //if we have a fname input then we are in the signup
    errors = getSignupFormErrors(fname_input.value, email_input.value, password_input.value, repeat_password_input.value)
}
else{
    //if we don't have a fname input then we are in the login page
    errors = getLoginFormErrors(email_input.value, password_input.value )
}
if(errors.length > 0){
    //if there are any errors
    e.preventDefault()
    error_message.innerText = errors.join(". ") 
}
})
function getSignupFormErrors(fname, email, password, repeatpassword){
    let errors = []

    if(fname ==='' || fname == null){
        errors.push('fname is required')
        fname_input.parentElement.classList.add('incorrect')
    }
    if(password.length < 8){
        errors.push('password must have at least 8 characters')
         password_input.parentElement.classList.add('incorrect')
    }

     if(email ==='' || email == null){
        errors.push('email is required')
        email_input.parentElement.classList.add('incorrect')
    }

     if(password ==='' || password == null){
        errors.push('password is required')
        password_input.parentElement.classList.add('incorrect')
    }
    if(password !== repeatpassword){
        errors.push('password does not match')
         password_input.parentElement.classList.add('incorrect')
          repeat_password_input.parentElement.classList.add('incorrect')
    }
          return errors;
}
function getLoginFormErrors(email, password){
    let errors = []
    if(email ==='' || email == null){
        errors.push('email is required')
        email_input.parentElement.classList.add('incorrect')
    }

     if(password ==='' || password == null){
        errors.push('password is required')
        password_input.parentElement.classList.add('incorrect')
    }
    return errors;
}

const allInputs = [fname_input, email_input, password_input, repeat_password_input].filter(input => input != null)
allInputs.forEach(input =>{
input.addEventListener('input',() =>{
    if(input.parentElement.classList.contains('incorrect')){
        input.parentElement.classList.remove('incorrect')
           error_message.innerText= ''
    }
})
})