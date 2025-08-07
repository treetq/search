import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TexteCard } from './texte-card';

describe('TexteCard', () => {
  let component: TexteCard;
  let fixture: ComponentFixture<TexteCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TexteCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TexteCard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
