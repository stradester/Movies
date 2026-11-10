// All of the models for the Capitals project are defined here.

// Movie model
export function MovieModel(MovieID, Title, FileType, RatingID, IMDbURL, SortName, ReleaseDate, RunningTime) {
    this.MovieID = MovieID;
    this.Title = Title;
    this.FileType = FileType;
    this.RatingID = RatingID;
    this.IMDbURL = IMDbURL;
    this.SortName = SortName;
    this.ReleaseDate = ReleaseDate;
    this.RunningTime = RunningTime;
}