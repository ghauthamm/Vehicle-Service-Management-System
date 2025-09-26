// Main AngularJS Application
angular.module('vehicleServiceApp', ['ngRoute'])

.config(['$routeProvider', '$locationProvider', function($routeProvider, $locationProvider) {
    $routeProvider
        .when('/', {
            templateUrl: 'views/home.html',
            controller: 'HomeController'
        })
        .when('/login', {
            templateUrl: 'views/auth/login.html',
            controller: 'AuthController'
        })
        .when('/register', {
            templateUrl: 'views/auth/register.html',
            controller: 'AuthController'
        })
        .when('/dashboard', {
            templateUrl: 'views/dashboard.html',
            controller: 'DashboardController',
            requireAuth: true
        })
        .when('/profile', {
            templateUrl: 'views/profile.html',
            controller: 'ProfileController',
            requireAuth: true
        })
        .when('/vehicles', {
            templateUrl: 'views/vehicles/list.html',
            controller: 'VehicleController',
            requireAuth: true
        })
        .when('/vehicles/add', {
            templateUrl: 'views/vehicles/add.html',
            controller: 'VehicleController',
            requireAuth: true
        })
        .when('/vehicles/edit/:id', {
            templateUrl: 'views/vehicles/edit.html',
            controller: 'VehicleController',
            requireAuth: true
        })
        .when('/vehicles/view/:id', {
            templateUrl: 'views/vehicles/view.html',
            controller: 'VehicleController',
            requireAuth: true
        })
        .when('/services', {
            templateUrl: 'views/services/list.html',
            controller: 'ServiceController'
        })
        .when('/services/:id', {
            templateUrl: 'views/services/detail.html',
            controller: 'ServiceController'
        })
        .when('/bookings', {
            templateUrl: 'views/bookings/list.html',
            controller: 'BookingController',
            requireAuth: true
        })
        .when('/bookings/new', {
            templateUrl: 'views/bookings/create.html',
            controller: 'BookingController',
            requireAuth: true
        })
        .when('/bookings/view/:id', {
            templateUrl: 'views/bookings/view.html',
            controller: 'BookingController',
            requireAuth: true
        })
        .when('/invoices', {
            templateUrl: 'views/invoices/list.html',
            controller: 'InvoiceController',
            requireAuth: true
        })
        .when('/invoices/view/:id', {
            templateUrl: 'views/invoices/view.html',
            controller: 'InvoiceController',
            requireAuth: true
        })
        .when('/payment/:invoiceId', {
            templateUrl: 'views/payment/pay.html',
            controller: 'PaymentController',
            requireAuth: true
        })
        .otherwise({
            redirectTo: '/'
        });
}])

.run(['$rootScope', '$location', 'AuthService', function($rootScope, $location, AuthService) {
    // Global variables
    $rootScope.API_URL = 'http://localhost:5000/api';
    $rootScope.loading = false;
    
    // Check authentication on route change
    $rootScope.$on('$routeChangeStart', function(event, next, current) {
        if (next.requireAuth && !AuthService.isAuthenticated()) {
            $location.path('/login');
        }
    });
    
    // Update authentication status
    $rootScope.$on('$routeChangeSuccess', function() {
        $rootScope.isAuthenticated = AuthService.isAuthenticated();
        $rootScope.user = AuthService.getCurrentUser();
    });
    
    // Initialize authentication
    AuthService.checkAuth();
}])

.controller('HomeController', ['$scope', 'ServiceService', function($scope, ServiceService) {
    $scope.featuredServices = [];
    $scope.loading = true;
    
    // Load featured services
    ServiceService.getAllServices().then(function(response) {
        $scope.featuredServices = response.data.services.slice(0, 6);
        $scope.loading = false;
    }).catch(function(error) {
        console.error('Error loading services:', error);
        $scope.loading = false;
    });
}])

.controller('ProfileController', ['$scope', 'AuthService', function($scope, AuthService) {
    $scope.user = AuthService.getCurrentUser();
    $scope.loading = false;
    $scope.editMode = false;
    $scope.formData = angular.copy($scope.user);
    
    $scope.toggleEdit = function() {
        $scope.editMode = !$scope.editMode;
        if (!$scope.editMode) {
            $scope.formData = angular.copy($scope.user);
        }
    };
    
    $scope.updateProfile = function() {
        $scope.loading = true;
        
        AuthService.updateProfile($scope.formData).then(function(response) {
            $scope.user = response.data.user;
            $scope.editMode = false;
            showToast('Profile updated successfully', 'success');
            $scope.loading = false;
        }).catch(function(error) {
            showToast(error.data.message || 'Error updating profile', 'error');
            $scope.loading = false;
        });
    };
    
    $scope.changePassword = function() {
        if ($scope.passwordData.newPassword !== $scope.passwordData.confirmPassword) {
            showToast('Passwords do not match', 'error');
            return;
        }
        
        $scope.loading = true;
        
        AuthService.changePassword($scope.passwordData).then(function(response) {
            showToast('Password changed successfully', 'success');
            $scope.passwordData = {};
            $scope.loading = false;
        }).catch(function(error) {
            showToast(error.data.message || 'Error changing password', 'error');
            $scope.loading = false;
        });
    };
    
    $scope.passwordData = {};
}]);

// Global utility functions
function showToast(message, type) {
    const toastElement = document.getElementById('toast');
    const toastBody = document.getElementById('toastMessage');
    
    toastBody.textContent = message;
    toastElement.className = `toast ${type === 'success' ? 'bg-success text-white' : 'bg-danger text-white'}`;
    
    const toast = new bootstrap.Toast(toastElement);
    toast.show();
}

// Global loading state
function setLoading(state) {
    const scope = angular.element(document.body).scope();
    scope.$apply(function() {
        scope.loading = state;
    });
}