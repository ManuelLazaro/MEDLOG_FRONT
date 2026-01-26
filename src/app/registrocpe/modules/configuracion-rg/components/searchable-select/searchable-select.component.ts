import { Component, Input, Output, EventEmitter, forwardRef, HostListener, ElementRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface SelectOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-searchable-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './searchable-select.component.html',
  styleUrls: ['./searchable-select.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SearchableSelectComponent),
      multi: true
    }
  ]
})
export class SearchableSelectComponent implements ControlValueAccessor {
  @Input() options: SelectOption[] | string[] = [];
  @Input() placeholder: string = 'Seleccione una opción';
  @Input() disabled: boolean = false;
  @Output() valueChange = new EventEmitter<any>();

  searchText: string = '';
  isOpen: boolean = false;
  selectedValue: any = '';
  selectedLabel: string = '';

  private onChange: any = () => {};
  private onTouched: any = () => {};

  constructor(private elementRef: ElementRef) {}

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
    }
  }

  get filteredOptions(): any[] {
    const searchLower = this.searchText.toLowerCase();

    if (this.isStringArray()) {
      const stringOptions = this.options as string[];
      if (!searchLower) return stringOptions;
      return stringOptions.filter(opt => opt.toLowerCase().includes(searchLower));
    } else {
      const selectOptions = this.options as SelectOption[];
      if (!searchLower) return selectOptions;
      return selectOptions.filter(opt =>
        opt.label.toLowerCase().includes(searchLower) ||
        opt.value.toLowerCase().includes(searchLower)
      );
    }
  }

  isStringArray(): boolean {
    return this.options.length > 0 && typeof this.options[0] === 'string';
  }

  toggleDropdown() {
    if (!this.disabled) {
      this.isOpen = !this.isOpen;
      if (this.isOpen) {
        setTimeout(() => {
          const input = this.elementRef.nativeElement.querySelector('.searchable-select-search');
          if (input) input.focus();
        }, 0);
      }
    }
  }

  selectOption(option: any) {
    if (this.isStringArray()) {
      this.selectedValue = option;
      this.selectedLabel = option;
    } else {
      this.selectedValue = option.value;
      this.selectedLabel = `${option.value} - ${option.label}`;
    }

    this.onChange(this.selectedValue);
    this.valueChange.emit(this.selectedValue);
    this.isOpen = false;
    this.searchText = '';
  }

  clearSelection(event: Event) {
    event.stopPropagation();
    this.selectedValue = '';
    this.selectedLabel = '';
    this.onChange('');
    this.valueChange.emit('');
  }

  // ControlValueAccessor methods
  writeValue(value: any): void {
    this.selectedValue = value || '';
    if (value) {
      if (this.isStringArray()) {
        this.selectedLabel = value;
      } else {
        const option = (this.options as SelectOption[]).find(opt => opt.value === value);
        this.selectedLabel = option ? `${option.value} - ${option.label}` : value;
      }
    } else {
      this.selectedLabel = '';
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}

