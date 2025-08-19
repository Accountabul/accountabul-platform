export const getUserDetails = () => {
    const userdetails = localStorage.getItem('user_details')
    return userdetails ? JSON.parse(userdetails) : ''
};
