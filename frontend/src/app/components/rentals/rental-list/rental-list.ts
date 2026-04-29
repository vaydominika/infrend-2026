import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RentalService } from '../../../services/rental.service';
import { PartnerService } from '../../../services/partner.service';
import { MachineService } from '../../../services/machine.service';
import { AuthService } from '../../../services/auth.service';
import { Rental, RentalStatus } from '../../../services/rental';
import { Partner } from '../../../services/partner';
import { Machine } from '../../../services/machine';


// PrimeNG
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { SelectModule } from 'primeng/select';
import { CheckboxModule } from 'primeng/checkbox';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { MessageModule } from 'primeng/message';
import { RadioButtonModule } from 'primeng/radiobutton';
import { DatePickerModule } from 'primeng/datepicker';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-rental-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    DialogModule,
    SelectModule,
    CheckboxModule,
    CardModule,
    TagModule,
    MessageModule,
    RadioButtonModule,
    DatePickerModule,
    ConfirmDialogModule
  ],
  templateUrl: './rental-list.html',
  styleUrl: './rental-list.css'
})
export class RentalList implements OnInit {
  rentals = signal<Rental[]>([]);
  partners = signal<Partner[]>([]);
  machines = signal<Machine[]>([]);
  
  displayStartDialog = false;
  displayCloseDialog = false;
  
  selectedPartner: Partner | null = null;
  selectedMachine: Machine | null = null;
  selectedStartDate: Date | null = null;
  selectedEndDate: Date | null = null;
  
  closingRental: Rental | null = null;
  isIntact = true;
  
  errorMessage = '';
  usePlannedEndDate = false;
  
  displayEditDialog = false;
  editingRental: Rental | null = null;

  constructor(
    private rentalService: RentalService,
    private partnerService: PartnerService,
    private machineService: MachineService,
    private confirmationService: ConfirmationService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.rentalService.getRentals().subscribe(data => this.rentals.set(data));
    this.partnerService.getPartners().subscribe(data => this.partners.set(data));
    this.machineService.getMachines().subscribe(data => this.machines.set(data));
  }

  showStartDialog() {
    this.displayStartDialog = true;
    this.selectedPartner = null;
    this.selectedMachine = null;
    this.selectedStartDate = new Date();
    this.selectedEndDate = null;
    this.errorMessage = '';
  }

  onPartnerChange(event: any) {
    if (event.value && event.value.balance < -50000) {
      this.errorMessage = 'A partner tartozása meghaladja az 50 000 Ft-ot, bérlés nem indítható!';
    } else {
      this.errorMessage = '';
    }
  }

  startRental() {
    if (!this.selectedPartner || this.selectedPartner.balance < -50000) return;
    if (!this.selectedMachine) return;

    this.rentalService.startRental({
      partnerId: this.selectedPartner.id!,
      machineId: this.selectedMachine.id,
      startDate: this.selectedStartDate || undefined,
      endDate: this.selectedEndDate || undefined
    }).subscribe({
      next: () => {
        this.displayStartDialog = false;
        this.loadData();
      },
      error: (err) => this.errorMessage = err.error.message || 'Hiba történt bérlés indításakor.'
    });
  }

  showCloseDialog(rental: any) {
    this.closingRental = rental;
    this.isIntact = true;
    this.usePlannedEndDate = false;
    this.displayCloseDialog = true;
  }

  closeRental() {
    if (!this.closingRental || !this.closingRental.id) return;
    this.rentalService.closeRental(this.closingRental.id, this.isIntact, this.usePlannedEndDate).subscribe(() => {
      this.displayCloseDialog = false;
      this.loadData();
    });
  }

  showEditDialog(rental: any) {
    this.editingRental = { ...rental };
    this.selectedPartner = this.partners().find(p => p.id === rental.partner.id) || null;
    this.selectedMachine = this.machines().find(m => m.id === rental.machine.id) || null;
    this.selectedStartDate = new Date(rental.startDate);
    this.selectedEndDate = rental.endDate ? new Date(rental.endDate) : null;
    this.displayEditDialog = true;
  }

  saveRental() {
    if (!this.editingRental || !this.editingRental.id || !this.selectedPartner || !this.selectedMachine) return;

    const updateData: Partial<Rental> = {
      partner: this.selectedPartner,
      machine: this.selectedMachine,
      status: this.editingRental.status,
      isIntact: this.editingRental.isIntact,
      startDate: this.selectedStartDate || undefined,
      endDate: this.selectedEndDate || undefined
    };

    this.rentalService.updateRental(this.editingRental.id, updateData).subscribe(() => {
      this.displayEditDialog = false;
      this.loadData();
    });
  }

  deleteRental(id: number) {
    this.confirmationService.confirm({
      message: 'Biztosan törölni szeretné ezt a kölcsönzést?',
      header: 'Megerősítés',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Igen',
      rejectLabel: 'Mégse',
      acceptButtonStyleClass: 'p-button-danger',
      rejectButtonStyleClass: 'p-button-secondary p-button-text',
      accept: () => {
        this.rentalService.deleteRental(id).subscribe(() => {
          this.loadData();
        });
      }
    });
  }

  getStatusSeverity(status: string): "success" | "info" | "warn" {
    return status === 'ACTIVE' ? 'warn' : 'info';
  }
}
