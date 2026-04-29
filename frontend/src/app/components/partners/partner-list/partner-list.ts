import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PartnerService } from '../../../services/partner.service';
import { AuthService } from '../../../services/auth.service';
import { Partner } from '../../../services/partner';


// PrimeNG
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-partner-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    TableModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    CardModule,
    TagModule,
    ConfirmDialogModule
  ],
  templateUrl: './partner-list.html',
  styleUrl: './partner-list.css'
})
export class PartnerList implements OnInit {
  partners = signal<Partner[]>([]);
  displayDialog = false;
  isEdit = false;
  
  partner: Partial<Partner> = {
    companyName: '',
    representativeName: '',
    taxId: '',
    registrationNumber: '',
    address: ''
  };

  constructor(
    private partnerService: PartnerService,
    private confirmationService: ConfirmationService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadPartners();
  }

  loadPartners() {
    this.partnerService.getPartners().subscribe(data => {
      this.partners.set(data);
    });
  }

  showDialog(editPartner?: Partner) {
    if (editPartner) {
      this.partner = { ...editPartner };
      this.isEdit = true;
    } else {
      this.resetForm();
      this.isEdit = false;
    }
    this.displayDialog = true;
  }

  savePartner() {
    if (this.isEdit && this.partner.id) {
      this.partnerService.updatePartner(this.partner.id, this.partner as Partner).subscribe(() => {
        this.finishSave();
      });
    } else {
      this.partnerService.createPartner(this.partner as Partner).subscribe(() => {
        this.finishSave();
      });
    }
  }

  finishSave() {
    this.displayDialog = false;
    this.loadPartners();
    this.resetForm();
  }

  resetForm() {
    this.partner = {
      companyName: '',
      representativeName: '',
      taxId: '',
      registrationNumber: '',
      address: ''
    };
  }

  deletePartner(id: number) {
    this.confirmationService.confirm({
      message: 'Biztosan törölni szeretné ezt a partnert?',
      header: 'Megerősítés',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Igen',
      rejectLabel: 'Mégse',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-secondary p-button-text',
      accept: () => {
        this.partnerService.deletePartner(id).subscribe(() => {
          this.loadPartners();
        });
      }
    });
  }

  getBalanceSeverity(balance: number): "success" | "danger" | "warn" {
    if (balance > 0) return 'success';
    if (balance < -50000) return 'danger';
    if (balance < 0) return 'warn';
    return 'success';
  }
}
