angular.module('vehicleServiceApp')
.controller('AuthController', ['$scope', '$location', 'AuthService', function($scope, $location, AuthService) {
    $scope.loginData = {};
    $scope.registerData = {};
    $scope.loading = false;
    
    // Login function
    $scope.login = function() {
        $scope.loading = true;
        
        AuthService.login($scope.loginData)
            .then(function(response) {
                showToast('Login successful!', 'success');
                $location.path('/dashboard');
                $scope.loading = false;
            })
            .catch(function(error) {
                showToast(error.data.message || 'Login failed', 'error');
                $scope.loading = false;
            });
    };
    
    // Register function
    $scope.register = function() {
        // Validate password match
        if ($scope.registerData.password !== $scope.registerData.confirmPassword) {
            showToast('Passwords do not match', 'error');
            return;
        }
        
        $scope.loading = true;
        
        AuthService.register($scope.registerData)
            .then(function(response) {
                showToast('Registration successful!', 'success');
                $location.path('/dashboard');
                $scope.loading = false;
            })
            .catch(function(error) {
                showToast(error.data.message || 'Registration failed', 'error');
                $scope.loading = false;
            });
    };
    
    // Redirect if already authenticated
    if (AuthService.isAuthenticated()) {
        $location.path('/dashboard');
    }
}]);