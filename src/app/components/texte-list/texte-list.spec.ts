import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TexteList } from './texte-list';

describe('TexteList', () => {
  let component: TexteList;
  let fixture: ComponentFixture<TexteList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TexteList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TexteList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
