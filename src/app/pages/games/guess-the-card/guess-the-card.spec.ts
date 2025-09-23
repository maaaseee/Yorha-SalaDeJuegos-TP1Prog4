import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GuessTheCard } from './guess-the-card';

describe('GuessTheCard', () => {
  let component: GuessTheCard;
  let fixture: ComponentFixture<GuessTheCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GuessTheCard]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GuessTheCard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
