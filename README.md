# Soul Exam - Board Exam Preparation Platform

A static website to help students track board exams, manage chapters, and get intelligent study recommendations based on exam proximity and chapter frequency.

## Features

- Track multiple exams with subjects, dates, and chapters
- Group exams by tags (e.g., CBSE Class 10, CBSE Class 12)
- Live countdown to each exam
- Important dates tracking (practicals, admit cards, pre-boards, results)
- Smart chapter recommendations based on exam urgency and frequency
- Progress dashboard with readiness scores
- Study streak tracking
- Smart warnings for exam clustering and slow pace
- Export exams to calendar (.ics format)
- Export/import data as JSON
- Dark/light theme support
- Fully responsive design
- All data stored locally using localStorage

## Tech Stack

- HTML5
- CSS3 (with Tailwind CSS via CDN)
- Vanilla JavaScript (no frameworks)
- Chart.js for visualizations
- Font Awesome icons
- GitHub Pages deployment ready

## How to Use

1. Add your exams with tag, subject, date, and time
2. Add chapters to each exam
3. Mark chapters as complete as you study
4. Check "Today" view for personalized recommendations
5. Monitor progress via Analytics dashboard
6. Export to calendar or backup your data anytime

## Smart Recommendations Algorithm

Chapters are recommended based on:
```
Priority Score = (Exam Urgency × 0.6) + (Chapter Frequency × 0.4)

Where:
- Exam Urgency = 100 / (days until nearest exam with this chapter + 1)
- Chapter Frequency = (number of exams with chapter) / (total exams) × 100
```

## Readiness Score Formula

```
Readiness = (Completion % × 0.7) + (Time Buffer Score × 0.3)

Where:
- Completion % = completed chapters / total chapters
- Time Buffer Score = min(days remaining / expected days needed, 1) × 100
```

## Deployment

The site is static and can be deployed to GitHub Pages:

1. Push to GitHub
2. Enable GitHub Pages in settings
3. Set source to main branch, root folder
4. Access at `username.github.io/soul-exam`

## Data Storage

All data is stored locally in your browser using localStorage. No data is sent to any server. Your data persists across sessions and device refreshes.

## Privacy

Soul Exam respects your privacy. All exam data, chapters, and progress are stored only in your browser. Nothing is tracked or sent anywhere.

## Browser Support

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT
