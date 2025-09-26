// Admin AngularJS Application
angular.module('adminApp', ['ngRoute'])

.config(['$routeProvider', function($routeProvider) {
    $routeProvider
        .when('/login', {
            templateUrl: 'views/login.html',
            controller: 'AuthController'
        })
        .when('/dashboard', {
            templateUrl: 'views/dashboard.html',
            controller: 'DashboardController',
            requireAuth: true
        })
        .when('/users', {
            templateUrl: 'views/users.html',
            controller: 'UsersController',
            requireAuth: true
        })
        .when('/vehicles', {
            templateUrl: 'views/vehicles.html',
            controller: 'VehiclesController',
            requireAuth: true
        })
        .when('/services', {
            templateUrl: 'views/services.html',
            controller: 'ServicesController',
            requireAuth: true
        })
        .when('/bookings', {
            templateUrl: 'views/bookings.html',
            controller: 'BookingsController',
            requireAuth: true
        })
        .when('/slots', {
            templateUrl: 'views/slots.html',
            controller: 'SlotsController',
            requireAuth: true
        })
        .when('/invoices', {
            templateUrl: 'views/invoices.html',
            controller: 'InvoicesController',
            requireAuth: true
        })
        .when('/payments', {
            templateUrl: 'views/payments.html',
            controller: 'PaymentsController',
            requireAuth: true
        })
        .otherwise({
            redirectTo: '/login'
        });
}])

.run(['$rootScope', '$location', function($rootScope, $location) {
    $rootScope.API_URL = 'http://localhost:5000/api';
    
    // Check authentication
    $rootScope.$on('$routeChangeStart', function(event, next, current) {
        const token = localStorage.getItem('adminToken');
        const user = localStorage.getItem('adminUser');
        
        if (token && user) {
            $rootScope.isAuthenticated = true;
            $rootScope.user = JSON.parse(user);
        } else {
            $rootScope.isAuthenticated = false;
            $rootScope.user = null;
        }
        
        if (next.requireAuth && !$rootScope.isAuthenticated) {
            $location.path('/login');
        } else if (!next.requireAuth && $rootScope.isAuthenticated) {
            $location.path('/dashboard');
        }
    });
}])

.controller('AuthController', ['$scope', '$http', '$location', function($scope, $http, $location) {
    $scope.loginData = {};
    $scope.loading = false;
    
    $scope.login = function() {
        $scope.loading = true;
        
        $http.post('http://localhost:5000/api/auth/login', $scope.loginData)
            .then(function(response) {
                if (response.data.user.role === 'admin') {
                    localStorage.setItem('adminToken', response.data.token);
                    localStorage.setItem('adminUser', JSON.stringify(response.data.user));
                    $location.path('/dashboard');
                } else {
                    alert('Access denied. Admin privileges required.');
                }
                $scope.loading = false;
            })
            .catch(function(error) {
                alert(error.data.message || 'Login failed');
                $scope.loading = false;
            });
    };
}])

.controller('SidebarController', ['$scope', '$location', function($scope, $location) {
    $scope.logout = function() {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        $location.path('/login');
    };
}])

.controller('DashboardController', ['$scope', '$http', function($scope, $http) {
    $scope.stats = {};
    $scope.loading = true;
    
    // Set authorization header
    const token = localStorage.getItem('adminToken');
    if (token) {
        $http.defaults.headers.common['Authorization'] = 'Bearer ' + token;
    }
    
    $http.get('http://localhost:5000/api/admin/dashboard')
        .then(function(response) {
            $scope.stats = response.data.data;
            $scope.loading = false;
        })
        .catch(function(error) {
            console.error('Error loading dashboard:', error);
            $scope.loading = false;
        });
}])

.controller('UsersController', ['$scope', '$http', function($scope, $http) {
    $scope.users = [];
    $scope.loading = true;
    
    const token = localStorage.getItem('adminToken');
    if (token) {
        $http.defaults.headers.common['Authorization'] = 'Bearer ' + token;
    }
    
    $http.get('http://localhost:5000/api/users')
        .then(function(response) {
            $scope.users = response.data.users;
            $scope.loading = false;
        })
        .catch(function(error) {
            console.error('Error loading users:', error);
            $scope.loading = false;
        });
        
    $scope.toggleUserStatus = function(user) {
        $http.put(`http://localhost:5000/api/users/${user._id}/status`, { isActive: !user.isActive })
            .then(function(response) {
                user.isActive = response.data.user.isActive;
            })
            .catch(function(error) {
                alert('Error updating user status');
            });
    };
}])

.controller('VehiclesController', ['$scope', '$http', function($scope, $http) {
    $scope.vehicles = [];
    $scope.loading = true;
    
    const token = localStorage.getItem('adminToken');
    if (token) {
        $http.defaults.headers.common['Authorization'] = 'Bearer ' + token;
    }
    
    $http.get('http://localhost:5000/api/vehicles/admin/all')
        .then(function(response) {
            $scope.vehicles = response.data.vehicles;
            $scope.loading = false;
        })
        .catch(function(error) {
            console.error('Error loading vehicles:', error);
            $scope.loading = false;
        });
}])

.controller('ServicesController', ['$scope', '$http', function($scope, $http) {
    $scope.services = [];
    $scope.loading = true;
    $scope.newService = {};
    $scope.editingService = null;
    
    const token = localStorage.getItem('adminToken');
    if (token) {
        $http.defaults.headers.common['Authorization'] = 'Bearer ' + token;
    }
    
    function loadServices() {
        $http.get('http://localhost:5000/api/services')
            .then(function(response) {
                $scope.services = response.data.services;
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error loading services:', error);
                $scope.loading = false;
            });
    }
    
    loadServices();
    
    $scope.createService = function() {
        $http.post('http://localhost:5000/api/services', $scope.newService)
            .then(function(response) {
                $scope.services.push(response.data.service);
                $scope.newService = {};
                $('#addServiceModal').modal('hide');
            })
            .catch(function(error) {
                alert('Error creating service');
            });
    };
}])

.controller('BookingsController', ['$scope', '$http', function($scope, $http) {
    $scope.bookings = [];
    $scope.loading = true;
    
    const token = localStorage.getItem('adminToken');
    if (token) {
        $http.defaults.headers.common['Authorization'] = 'Bearer ' + token;
    }
    
    $http.get('http://localhost:5000/api/bookings/admin/all')
        .then(function(response) {
            $scope.bookings = response.data.bookings;
            $scope.loading = false;
        })
        .catch(function(error) {
            console.error('Error loading bookings:', error);
            $scope.loading = false;
        });
        
    $scope.updateBookingStatus = function(booking, status) {
        $http.put(`http://localhost:5000/api/bookings/${booking._id}/status`, { status: status })
            .then(function(response) {
                booking.status = status;
            })
            .catch(function(error) {
                alert('Error updating booking status');
            });
    };
}])

.controller('SlotsController', ['$scope', '$http', function($scope, $http) {
    $scope.slots = [];
    $scope.loading = true;
    $scope.newSlot = {};
    
    const token = localStorage.getItem('adminToken');
    if (token) {
        $http.defaults.headers.common['Authorization'] = 'Bearer ' + token;
    }
    
    function loadSlots() {
        $http.get('http://localhost:5000/api/admin/slots')
            .then(function(response) {
                $scope.slots = response.data.slots;
                $scope.loading = false;
            })
            .catch(function(error) {
                console.error('Error loading slots:', error);
                $scope.loading = false;
            });
    }
    
    loadSlots();
    
    $scope.createSlot = function() {
        $http.post('http://localhost:5000/api/admin/slots', $scope.newSlot)
            .then(function(response) {
                $scope.slots.push(response.data.slot);
                $scope.newSlot = {};
            })
            .catch(function(error) {
                alert('Error creating slot');
            });
    };
}])

.controller('InvoicesController', ['$scope', '$http', function($scope, $http) {
    $scope.invoices = [];
    $scope.loading = true;
    
    const token = localStorage.getItem('adminToken');
    if (token) {
        $http.defaults.headers.common['Authorization'] = 'Bearer ' + token;
    }
    
    $http.get('http://localhost:5000/api/payments/admin/invoices')
        .then(function(response) {
            $scope.invoices = response.data.invoices;
            $scope.loading = false;
        })
        .catch(function(error) {
            console.error('Error loading invoices:', error);
            $scope.loading = false;
        });
}])

.controller('PaymentsController', ['$scope', '$http', function($scope, $http) {
    $scope.payments = [];
    $scope.loading = true;
    
    const token = localStorage.getItem('adminToken');
    if (token) {
        $http.defaults.headers.common['Authorization'] = 'Bearer ' + token;
    }
    
    $http.get('http://localhost:5000/api/payments/admin/payments')
        .then(function(response) {
            $scope.payments = response.data.payments;
            $scope.loading = false;
        })
        .catch(function(error) {
            console.error('Error loading payments:', error);
            $scope.loading = false;
        });
}]);