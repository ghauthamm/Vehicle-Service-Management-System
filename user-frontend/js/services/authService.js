angular.module('vehicleServiceApp')
.service('AuthService', ['$http', '$rootScope', function($http, $rootScope) {
    const API_URL = 'http://localhost:5000/api';
    let currentUser = null;
    let token = localStorage.getItem('token');
    
    // Set authorization header
    if (token) {
        $http.defaults.headers.common['Authorization'] = 'Bearer ' + token;
    }
    
    this.login = function(credentials) {
        return $http.post(API_URL + '/auth/login', credentials)
            .then(function(response) {
                token = response.data.token;
                currentUser = response.data.user;
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(currentUser));
                $http.defaults.headers.common['Authorization'] = 'Bearer ' + token;
                $rootScope.isAuthenticated = true;
                $rootScope.user = currentUser;
                return response;
            });
    };
    
    this.register = function(userData) {
        return $http.post(API_URL + '/auth/register', userData)
            .then(function(response) {
                token = response.data.token;
                currentUser = response.data.user;
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(currentUser));
                $http.defaults.headers.common['Authorization'] = 'Bearer ' + token;
                $rootScope.isAuthenticated = true;
                $rootScope.user = currentUser;
                return response;
            });
    };
    
    this.logout = function() {
        token = null;
        currentUser = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        delete $http.defaults.headers.common['Authorization'];
        $rootScope.isAuthenticated = false;
        $rootScope.user = null;
    };
    
    this.isAuthenticated = function() {
        return !!token && !!currentUser;
    };
    
    this.getCurrentUser = function() {
        return currentUser;
    };
    
    this.getToken = function() {
        return token;
    };
    
    this.checkAuth = function() {
        const storedUser = localStorage.getItem('user');
        const storedToken = localStorage.getItem('token');
        
        if (storedToken && storedUser) {
            token = storedToken;
            currentUser = JSON.parse(storedUser);
            $http.defaults.headers.common['Authorization'] = 'Bearer ' + token;
            $rootScope.isAuthenticated = true;
            $rootScope.user = currentUser;
        }
    };
    
    this.updateProfile = function(profileData) {
        return $http.put(API_URL + '/auth/profile', profileData)
            .then(function(response) {
                currentUser = response.data.user;
                localStorage.setItem('user', JSON.stringify(currentUser));
                $rootScope.user = currentUser;
                return response;
            });
    };
    
    this.changePassword = function(passwordData) {
        return $http.put(API_URL + '/auth/change-password', passwordData);
    };
}]);