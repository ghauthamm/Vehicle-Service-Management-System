angular.module('vehicleServiceApp')
.service('InvoiceService', ['ApiService', function(ApiService) {
    
    this.getUserInvoices = function(params) {
        let endpoint = '/payments/invoices';
        if (params) {
            const queryString = Object.keys(params)
                .map(key => key + '=' + params[key])
                .join('&');
            endpoint += '?' + queryString;
        }
        return ApiService.get(endpoint);
    };
    
    this.getInvoiceById = function(id) {
        return ApiService.get('/payments/invoices/' + id);
    };
    
    this.processPayment = function(invoiceId, paymentData) {
        return ApiService.post('/payments/pay/' + invoiceId, paymentData);
    };
    
    this.getPaymentHistory = function(params) {
        let endpoint = '/payments/history';
        if (params) {
            const queryString = Object.keys(params)
                .map(key => key + '=' + params[key])
                .join('&');
            endpoint += '?' + queryString;
        }
        return ApiService.get(endpoint);
    };
}]);