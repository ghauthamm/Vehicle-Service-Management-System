angular.module('vehicleServiceApp')
.service('ApiService', ['$http', function($http) {
    const API_URL = 'http://localhost:5000/api';
    
    this.get = function(endpoint) {
        return $http.get(API_URL + endpoint);
    };
    
    this.post = function(endpoint, data) {
        return $http.post(API_URL + endpoint, data);
    };
    
    this.put = function(endpoint, data) {
        return $http.put(API_URL + endpoint, data);
    };
    
    this.delete = function(endpoint) {
        return $http.delete(API_URL + endpoint);
    };
    
    this.upload = function(endpoint, formData) {
        return $http.post(API_URL + endpoint, formData, {
            transformRequest: angular.identity,
            headers: { 'Content-Type': undefined }
        });
    };
}]);