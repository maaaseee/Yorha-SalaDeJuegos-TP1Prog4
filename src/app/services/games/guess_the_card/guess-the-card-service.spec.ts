import { TestBed } from '@angular/core/testing';

import { GuessTheCardService } from './guess-the-card-service';

describe('GuessTheCardService', () => {
  let service: GuessTheCardService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GuessTheCardService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
