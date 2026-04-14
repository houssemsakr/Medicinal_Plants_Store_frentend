import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Medicine } from '../models/medicine.model';
import { ApiResponse } from '../models/ApiResponse.model';
import { LoginRequest } from '../models/LoginRequest.model';
import { User } from '../models/user.model';
import { CreateUserRequest } from '../models/CreateUserRequest.model';
import { LoginResponse } from '../models/LoginResponse.model';
import { Achat, AchatStatus, PaymentStatus, PaymentMethod } from '../models/achat.model';
import { MedicineAvailability } from '../models/medicine-availability.model';
import { map } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';
import { ChatResponse } from '../models/chat-message.model';
import { DiseaseAnalysis } from '../models/disease-analysis.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  // URLs des différents microservices
  private userServiceUrl = 'http://localhost:8081/api/v1';
  private medicineServiceUrl = 'http://localhost:8082/api/v1';
  private achatServiceUrl = 'http://localhost:8083/api/v1';
    private aiServiceUrl = 'http://localhost:8000/api';
 private gatewayUrl = 'http://localhost:8080/api/v1';
 
  private authStatusSubject = new BehaviorSubject<boolean>(this.isAuthenticated());
  authStatus$ = this.authStatusSubject.asObservable();

  constructor(private http: HttpClient) {}

    // ==================== AI SERVICE (via Gateway) ====================
  
  analyzePlantImage(file: File): Observable<ApiResponse<DiseaseAnalysis>> {
    const formData = new FormData();
    formData.append('file', file);
    // Via Gateway
    return this.http.post<ApiResponse<DiseaseAnalysis>>(
      `${this.gatewayUrl}/ai/analyze-plant`, 
      formData
    );
  }

  sendChatMessage(message: string): Observable<ApiResponse<ChatResponse>> {
    // Via Gateway
    return this.http.post<ApiResponse<ChatResponse>>(
      `${this.gatewayUrl}/ai/chat`, 
      { message }
    );
  }

  checkAIHealth(): Observable<ApiResponse<any>> {
    // Via Gateway
    return this.http.get<ApiResponse<any>>(`${this.gatewayUrl}/ai/health`);
  }

  // ==================== AUTHENTIFICATION ====================
  loginUser(credentials: { email: string, password: string }): Observable<ApiResponse<LoginResponse>> {
    return this.http.post<ApiResponse<LoginResponse>>(`${this.userServiceUrl}/users/auth/login`, credentials);
  }

  registerUser(userData: CreateUserRequest): Observable<ApiResponse<User>> {
    return this.http.post<ApiResponse<User>>(`${this.userServiceUrl}/users`, userData);
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    this.authStatusSubject.next(false);
  }

  isUser(): boolean {
    return this.isAuthenticated();
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  isAdmin(): boolean {
    const role = localStorage.getItem('role');
    return role === 'ADMIN';
  }

  isCustomer(): boolean {
    const role = localStorage.getItem('role');
    return role === 'CUSTOMER';
  }

  isReceptionist(): boolean {
    const role = localStorage.getItem('role');
    return role === 'RECEPTIONIST';
  }

  // ==================== UTILISATEURS (USER-SERVICE PORT 8081) ====================
  getUserById(userId: string): Observable<ApiResponse<User>> {
    return this.http.get<ApiResponse<User>>(`${this.userServiceUrl}/users/${userId}`);
  }

  getUserByUsername(username: string): Observable<ApiResponse<User>> {
    return this.http.get<ApiResponse<User>>(`${this.userServiceUrl}/users/username/${username}`);
  }

  getUserByEmail(email: string): Observable<ApiResponse<User>> {
    return this.http.get<ApiResponse<User>>(`${this.userServiceUrl}/users/email/${email}`);
  }

  getAllUsers(): Observable<ApiResponse<User[]>> {
    return this.http.get<ApiResponse<User[]>>(`${this.userServiceUrl}/users`);
  }

  createUser(userData: CreateUserRequest): Observable<ApiResponse<User>> {
    return this.registerUser(userData);
  }

  updateUser(userId: string, userData: CreateUserRequest): Observable<ApiResponse<User>> {
    return this.http.put<ApiResponse<User>>(`${this.userServiceUrl}/users/${userId}`, userData);
  }

  deleteUser(userId: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.userServiceUrl}/users/${userId}`);
  }

  getTotalUsersCount(): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(`${this.userServiceUrl}/users/count`);
  }

  checkUserExists(userId: string): Observable<ApiResponse<boolean>> {
    return this.http.get<ApiResponse<boolean>>(`${this.userServiceUrl}/users/exists/${userId}`);
  }

  // ==================== ENVOI DE TOKENS (USER-SERVICE) ====================
  sendResetToken(email: string): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.userServiceUrl}/users/auth/send-token?email=${email}`, {});
  }

  verifyToken(request: { email: string, tokenText: string }): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.userServiceUrl}/users/auth/verify-token`, request);
  }

  resetPassword(request: { email: string, tokenText: string, newPassword: string, confirmPassword: string }): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>(`${this.userServiceUrl}/users/auth/reset-password`, request);
  }

  // ==================== MEDICINE-SERVICE (PORT 8082) ====================
  
  // CREATE
  createMedicine(medicineData: FormData): Observable<ApiResponse<Medicine>> {
    return this.http.post<ApiResponse<Medicine>>(`${this.medicineServiceUrl}/medicines/with-photo`, medicineData);
  }

  createMedicineWithoutPhoto(medicineData: any): Observable<ApiResponse<Medicine>> {
    return this.http.post<ApiResponse<Medicine>>(`${this.medicineServiceUrl}/medicines`, medicineData);
  }

  // READ
  getAllMedicines(): Observable<ApiResponse<Medicine[]>> {
    return this.http.get<ApiResponse<Medicine[]>>(`${this.medicineServiceUrl}/medicines`);
  }

  getMedicineById(id: string): Observable<ApiResponse<Medicine>> {
    return this.http.get<ApiResponse<Medicine>>(`${this.medicineServiceUrl}/medicines/${id}`);
  }

  getMedicineByName(name: string): Observable<ApiResponse<Medicine>> {
    return this.http.get<ApiResponse<Medicine>>(`${this.medicineServiceUrl}/medicines/name/${name}`);
  }

  getMedicineByReference(reference: string): Observable<ApiResponse<Medicine>> {
    return this.http.get<ApiResponse<Medicine>>(`${this.medicineServiceUrl}/medicines/reference/${reference}`);
  }

  getAvailableMedicines(): Observable<ApiResponse<Medicine[]>> {
    return this.http.get<ApiResponse<Medicine[]>>(`${this.medicineServiceUrl}/medicines/available`);
  }

  getMedicinesByType(medicineType: string): Observable<ApiResponse<Medicine[]>> {
    return this.http.get<ApiResponse<Medicine[]>>(`${this.medicineServiceUrl}/medicines/type/${medicineType}`);
  }

  getMedicinesByManufacturer(manufacturer: string): Observable<ApiResponse<Medicine[]>> {
    return this.http.get<ApiResponse<Medicine[]>>(`${this.medicineServiceUrl}/medicines/manufacturer/${manufacturer}`);
  }

  searchMedicines(
    medicineType?: string,
    minPrice?: number,
    maxPrice?: number,
    manufacturer?: string,
    isAvailable?: boolean
  ): Observable<ApiResponse<Medicine[]>> {
    let params = new HttpParams();
    if (medicineType) params = params.set('medicineType', medicineType);
    if (minPrice) params = params.set('minPrice', minPrice.toString());
    if (maxPrice) params = params.set('maxPrice', maxPrice.toString());
    if (manufacturer) params = params.set('manufacturer', manufacturer);
    if (isAvailable !== undefined) params = params.set('isAvailable', isAvailable.toString());
    
    return this.http.get<ApiResponse<Medicine[]>>(`${this.medicineServiceUrl}/medicines/search`, { params });
  }

  // UPDATE
  updateMedicine(id: string, medicineData: any): Observable<ApiResponse<Medicine>> {
    return this.http.put<ApiResponse<Medicine>>(`${this.medicineServiceUrl}/medicines/${id}`, medicineData);
  }

  updateMedicineWithPhoto(id: string, formData: FormData): Observable<ApiResponse<Medicine>> {
    return this.http.put<ApiResponse<Medicine>>(`${this.medicineServiceUrl}/medicines/${id}/with-photo`, formData);
  }

  updateMedicineAvailability(id: string, available: boolean): Observable<ApiResponse<Medicine>> {
    return this.http.patch<ApiResponse<Medicine>>(`${this.medicineServiceUrl}/medicines/${id}/availability?available=${available}`, {});
  }

  updateMedicineStock(id: string, stockQuantity: number): Observable<ApiResponse<Medicine>> {
    return this.http.patch<ApiResponse<Medicine>>(`${this.medicineServiceUrl}/medicines/${id}/stock?stockQuantity=${stockQuantity}`, {});
  }

  // DELETE
  deleteMedicine(id: string): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.medicineServiceUrl}/medicines/${id}`);
  }

  // STOCK MANAGEMENT
  checkMedicineAvailability(id: string): Observable<ApiResponse<boolean>> {
    return this.http.get<ApiResponse<boolean>>(`${this.medicineServiceUrl}/medicines/${id}/available`);
  }

  reduceStock(id: string, quantity: number): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.medicineServiceUrl}/medicines/${id}/reduce-stock?quantity=${quantity}`, {});
  }

  increaseStock(id: string, quantity: number): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>(`${this.medicineServiceUrl}/medicines/${id}/increase-stock?quantity=${quantity}`, {});
  }

  getStockQuantity(id: string): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(`${this.medicineServiceUrl}/medicines/${id}/stock`);
  }

  getLowStockMedicines(threshold: number): Observable<ApiResponse<Medicine[]>> {
    return this.http.get<ApiResponse<Medicine[]>>(`${this.medicineServiceUrl}/medicines/low-stock?threshold=${threshold}`);
  }

  // STATISTICS
  getAvailableMedicinesCount(): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(`${this.medicineServiceUrl}/medicines/count/available`);
  }

  getMedicinesCountByType(medicineType: string): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(`${this.medicineServiceUrl}/medicines/count/type/${medicineType}`);
  }

  getTotalMedicinesCount(): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(`${this.medicineServiceUrl}/medicines/count/total`);
  }

  checkMedicineExists(id: string): Observable<ApiResponse<boolean>> {
    return this.http.get<ApiResponse<boolean>>(`${this.medicineServiceUrl}/medicines/exists/${id}`);
  }

  getAllMedicineTypes(): Observable<ApiResponse<string[]>> {
    return this.http.get<ApiResponse<string[]>>(`${this.medicineServiceUrl}/medicines/types`);
  }

  // COMMUNICATION BETWEEN SERVICES
  getMedicineWithPurchases(id: string): Observable<ApiResponse<MedicineAvailability>> {
    return this.http.get<ApiResponse<MedicineAvailability>>(`${this.medicineServiceUrl}/medicines/${id}/with-prescriptions`);
  }

  testUserService(userId: string): Observable<ApiResponse<any>> {
    return this.http.get<ApiResponse<any>>(`${this.medicineServiceUrl}/medicines/test/user/${userId}`);
  }

  // ==================== ACHAT-SERVICE (PORT 8083) ====================
  
  // CREATE
  createAchat(achatData: any): Observable<ApiResponse<Achat>> {
    return this.http.post<ApiResponse<Achat>>(`${this.achatServiceUrl}/achats`, achatData);
  }

  // READ
  getAchatById(id: string): Observable<ApiResponse<Achat>> {
    return this.http.get<ApiResponse<Achat>>(`${this.achatServiceUrl}/achats/${id}`);
  }

  getAchatByOrderNumber(orderNumber: string): Observable<ApiResponse<Achat>> {
    return this.http.get<ApiResponse<Achat>>(`${this.achatServiceUrl}/achats/order/${orderNumber}`);
  }

  getPurchasesByUserId(userId: string): Observable<ApiResponse<Achat[]>> {
    return this.http.get<ApiResponse<Achat[]>>(`${this.achatServiceUrl}/achats/user/${userId}`);
  }

  getRecentPurchasesByUserId(userId: string): Observable<ApiResponse<Achat[]>> {
    return this.http.get<ApiResponse<Achat[]>>(`${this.achatServiceUrl}/achats/user/${userId}/recent`);
  }

  getPurchasesByUserAndStatus(userId: string, status: AchatStatus): Observable<ApiResponse<Achat[]>> {
    return this.http.get<ApiResponse<Achat[]>>(`${this.achatServiceUrl}/achats/user/${userId}/status/${status}`);
  }

  getPurchasesByMedicineId(medicineId: string): Observable<ApiResponse<Achat[]>> {
    return this.http.get<ApiResponse<Achat[]>>(`${this.achatServiceUrl}/achats/medicine/${medicineId}`);
  }

  getPurchasesByStatus(status: AchatStatus): Observable<ApiResponse<Achat[]>> {
    return this.http.get<ApiResponse<Achat[]>>(`${this.achatServiceUrl}/achats/status/${status}`);
  }

  getPurchasesByDateRange(startDate: string, endDate: string): Observable<ApiResponse<Achat[]>> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http.get<ApiResponse<Achat[]>>(`${this.achatServiceUrl}/achats/date-range`, { params });
  }

  // UPDATE
  updatePurchaseStatus(id: string, status: AchatStatus): Observable<ApiResponse<Achat>> {
    return this.http.patch<ApiResponse<Achat>>(`${this.achatServiceUrl}/achats/${id}/status?status=${status}`, {});
  }

  updateDeliveryAddress(id: string, address: string): Observable<ApiResponse<Achat>> {
    return this.http.patch<ApiResponse<Achat>>(`${this.achatServiceUrl}/achats/${id}/address?address=${encodeURIComponent(address)}`, {});
  }

  updateTrackingNumber(id: string, trackingNumber: string): Observable<ApiResponse<Achat>> {
    return this.http.patch<ApiResponse<Achat>>(`${this.achatServiceUrl}/achats/${id}/tracking?trackingNumber=${trackingNumber}`, {});
  }

  updatePaymentStatus(id: string, paymentStatus: string): Observable<ApiResponse<Achat>> {
    return this.http.patch<ApiResponse<Achat>>(`${this.achatServiceUrl}/achats/${id}/payment?paymentStatus=${paymentStatus}`, {});
  }

  // DELETE
  cancelPurchase(id: string): Observable<ApiResponse<Achat>> {
    return this.http.delete<ApiResponse<Achat>>(`${this.achatServiceUrl}/achats/${id}/cancel`);
  }

  // STATISTICS
  countPurchasesByStatus(status: AchatStatus): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(`${this.achatServiceUrl}/achats/count/status/${status}`);
  }

  countPurchasesByUserAndStatus(userId: string, status: AchatStatus): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(`${this.achatServiceUrl}/achats/count/user/${userId}/status/${status}`);
  }

  calculateTotalSales(startDate: string, endDate: string): Observable<ApiResponse<number>> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http.get<ApiResponse<number>>(`${this.achatServiceUrl}/achats/statistics/sales`, { params });
  }

  calculateTotalSalesByUser(userId: string): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(`${this.achatServiceUrl}/achats/statistics/user/${userId}/total-spent`);
  }

  getBestSellingMedicines(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.achatServiceUrl}/achats/statistics/best-selling`);
  }

  getTopSpendingUsers(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.achatServiceUrl}/achats/statistics/top-spending-users`);
  }

  getDailySales(startDate: string, endDate: string): Observable<ApiResponse<any[]>> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http.get<ApiResponse<any[]>>(`${this.achatServiceUrl}/achats/statistics/daily-sales`, { params });
  }

  getTotalRevenue(): Observable<ApiResponse<number>> {
    return this.http.get<ApiResponse<number>>(`${this.achatServiceUrl}/achats/statistics/revenue`);
  }

  getSalesStatistics(startDate: string, endDate: string): Observable<ApiResponse<any>> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http.get<ApiResponse<any>>(`${this.achatServiceUrl}/achats/statistics/summary`, { params });
  }

  hasUserPurchasedMedicine(userId: string, medicineId: string): Observable<ApiResponse<boolean>> {
    return this.http.get<ApiResponse<boolean>>(`${this.achatServiceUrl}/achats/check/user/${userId}/medicine/${medicineId}`);
  }

  // ==================== HEALTH CHECK ====================
  checkMedicineServiceHealth(): Observable<any> {
    return this.http.get(`${this.medicineServiceUrl}/actuator/health`);
  }

  checkAchatServiceHealth(): Observable<any> {
    return this.http.get(`${this.achatServiceUrl}/actuator/health`);
  }

  checkUserServiceHealth(): Observable<any> {
    return this.http.get(`${this.userServiceUrl}/actuator/health`);
  }
}