import { TestBed } from '@angular/core/testing';

import { Texte } from './texte';

describe('Texte', () => {
  let service: Texte;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Texte);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
