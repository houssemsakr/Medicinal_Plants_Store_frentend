import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { NotFoundComponent } from './components/not-found/not-found.component';
import { RegisterComponent } from './components/register/register.component';
import { LoginComponent } from './components/login/login.component';
import { EditProfileComponent } from './components/profil/edit-profile/edit-profile.component';
import { ProfileComponent } from './components/profil/profile/profile.component';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';
import { AdminComponent } from './components/admin/admin/admin.component';
import { MedicinesComponent } from './components/medicine/medicines/medicines.component';
import { FindOrderComponent } from './components/achats/find-order/find-order.component';
import { ManageAchatsComponent } from './components/admin/manage-achats/manage-achats.component';
import { AddMedicineComponent } from './components/admin/add-medicine/add-medicine.component';
import { MedicineDetailsComponent } from './components/medicine/medicine-details/medicine-details.component';
import { EditMedicineComponent } from './components/admin/edit-medicine/edit-medicine.component';
import { EditAchatComponent } from './components/admin/edit-achat/edit-achat.component';
import { ManageMedicinesComponent } from './components/admin/manage-medicines/manage-medicines.component';
import { FindMedicineComponent } from './components/find-medicine/find-medicine.component';

export const routes: Routes = [
  {
    path: '',
    children: [
      { path: 'find-medicine', component: FindMedicineComponent, title: 'Find Medicine' },
      { path: 'home', component: HomeComponent, title: 'Home ' },
       { path: 'medicines', component: MedicinesComponent, title: 'Medicines' },
      { path: 'find-order', component: FindOrderComponent, title: 'Find My order ' },
      
      { path: 'edit-profile', component: EditProfileComponent, title: 'Edit Profile', canActivate: [authGuard] },
      
      { path: 'profile', component: ProfileComponent, title: 'Profile ',canActivate: [authGuard]},
       {path: 'admin', component: AdminComponent,title: 'Admin Dashboard', canActivate: [adminGuard]},
      
      
      { path: 'login', component: LoginComponent, title: 'Login' },
      { path: 'register', component: RegisterComponent, title: 'Register ' },
      { path: 'admin/manage-achats', component: ManageAchatsComponent, title: 'Manage Achats', canActivate: [adminGuard] },
      { path: 'admin/add-medicine', component: AddMedicineComponent, title: 'Add Medicine', canActivate: [adminGuard] },
{ path: 'admin/manage-medicines', component: ManageMedicinesComponent, title: 'Manage Medicines', canActivate: [adminGuard] },
      
    
      {  path: 'medicines/:id', component: MedicineDetailsComponent, title: 'Medicine Details' },
     { path: 'admin/edit-medicine/:id', component: EditMedicineComponent,  title: 'Edit Medicine ', canActivate: [adminGuard]},
      { path: 'admin/edit-achats/:id', component: EditAchatComponent, title: 'Edit Booking ',canActivate: [adminGuard] },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
  { path: '**', component: NotFoundComponent, title: 'Not Found' },
];