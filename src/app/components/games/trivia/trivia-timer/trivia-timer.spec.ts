import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TriviaTimer } from './trivia-timer';

describe('TriviaTimer', () => {
  let component: TriviaTimer;
  let fixture: ComponentFixture<TriviaTimer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TriviaTimer]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TriviaTimer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
