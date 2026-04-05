import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PartnerService } from '../../../services/partner.service';
import { AuthService } from '../../../services/auth.service';

// PrimeNG
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-partner-detail',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    TableModule,
    ButtonModule,
    CardModule,
    DatePickerModule,
    InputNumberModule,
    DialogModule,
    InputTextModule,
    TagModule
  ],
  templateUrl: './partner-detail.html',
  styleUrl: './partner-detail.css'
})
export class PartnerDetail implements OnInit {
  partner = signal<any>(null);
  transactions = signal<any[]>([]);
  
  displayDepositDialog = false;
  depositAmount = 0;
  depositDescription = '';

  constructor(
    private route: ActivatedRoute,
    private partnerService: PartnerService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    const id = parseInt(this.route.snapshot.paramMap.get('id')!);
    this.loadPartner(id);
    this.loadTransactions(id);
  }

  loadPartner(id: number) {
    this.partnerService.getPartner(id).subscribe(data => {
      this.partner.set(data);
    });
  }

  loadTransactions(id: number) {
    this.partnerService.getTransactions(id).subscribe(data => {
      this.transactions.set(data);
    });
  }

  showDepositDialog() {
    this.displayDepositDialog = true;
    this.depositAmount = 0;
    this.depositDescription = 'Befizetés';
  }

  saveDeposit() {
    this.partnerService.addDeposit(this.partner().id, { 
      amount: this.depositAmount, 
      description: this.depositDescription 
    }).subscribe(() => {
      this.displayDepositDialog = false;
      this.loadPartner(this.partner().id);
      this.loadTransactions(this.partner().id);
    });
  }

  getTransactionTypeSeverity(type: string): "success" | "danger" | "info" | "warn" {
    switch (type) {
      case 'DEPOSIT':
      case 'REGISTRATION_FEE':
      case 'SECURITY_DEPOSIT_REFUND':
        return 'success';
      case 'RENTAL_FEE':
      case 'SECURITY_DEPOSIT_FEE':
        return 'danger';
      default:
        return 'info';
    }
  }

  getTransactionTypeLabel(type: string): string {
    switch (type) {
      case 'DEPOSIT': return 'Befizetés';
      case 'REGISTRATION_FEE': return 'Regisztrációs díj';
      case 'RENTAL_FEE': return 'Bérleti díj';
      case 'SECURITY_DEPOSIT_FEE': return 'Letét levonás';
      case 'SECURITY_DEPOSIT_REFUND': return 'Letét visszatérítés';
      default: return type;
    }
  }

  translateDescription(desc: string | null): string {
    if (!desc) return '';
    
    const mappings: { [key: string]: string } = {
      'Initial registration fee': 'Kezdeti regisztrációs díj',
      'Rental fee for': 'Bérleti díj',
      'Security deposit for machine:': 'Biztonsági letét a gépért:',
      'Security deposit refund for machine:': 'Biztonsági letét visszatérítése a gépért:'
    };

    let result = desc;
    for (const [key, val] of Object.entries(mappings)) {
      if (result.startsWith(key)) {
        result = result.replace(key, val);
        result = result.replace('days', 'napra');
        break;
      }
    }
    
    return result;
  }
}
