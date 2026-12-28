import {expect,it} from "vitest";
import {youtubeId} from "../../src/features/content/PlyrVideoPlayer";
it("uses native controls for supported links with a valid YouTube ID",()=>{
  for(const path of ["youtu.be/","www.youtube.com/watch?v=","youtube.com/shorts/","www.youtube-nocookie.com/embed/"]){
    expect(youtubeId("https://"+path+"abcdefgh_12")).toBe("abcdefgh_12");
  }
  expect(youtubeId("https://example.com/watch?v=abcdefgh_12")).toBeUndefined();
  expect(youtubeId("https://youtu.be/bad")).toBeUndefined();
});
