import { Routes } from '@angular/router';
import { MachineList } from './components/machines/machine-list/machine-list';
import { PartnerList } from './components/partners/partner-list/partner-list';
import { PartnerDetail } from './components/partners/partner-detail/partner-detail';
import { RentalList } from './components/rentals/rental-list/rental-list';
import { LoginComponent } from './components/login/login';
import { RegisterComponent } from './components/register/register';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/machines', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'machines', component: MachineList, canActivate: [authGuard] },
  { path: 'partners', component: PartnerList, canActivate: [authGuard] },
  { path: 'partners/:id', component: PartnerDetail, canActivate: [authGuard] },
  { path: 'rentals', component: RentalList, canActivate: [authGuard] },
];
