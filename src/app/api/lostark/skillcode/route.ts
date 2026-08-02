import puppeteer from "puppeteer";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const nickname = request.nextUrl.searchParams.get("nickname");
  if (!nickname) {
    return NextResponse.json({ error: "닉네임이 입력이 필요합니다." }, { status: 400 });
  }

  if (!/^[a-zA-Z0-9가-힣]+$/.test(nickname)) {
    return NextResponse.json({ error: "닉네임에는 특수문자, 띄어쓰기가 포함될 수 없습니다.." }, { status: 400 });
  }

  if (nickname.length < 2 || nickname.length > 12) {
    return NextResponse.json({ error: "닉네임은 2자 이상 12자 이하이어야 합니다." }, { status: 400 });
  }

  const url = `https://lostark.game.onstove.com/Profile/Character/${encodeURIComponent(nickname)}`;
  let browser: Awaited<ReturnType<typeof puppeteer.launch>> | null = null;

  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-accelerated-2d-canvas",
        "--no-zygote",
        "--disable-gpu",
        "--window-size=800,600",
      ],
      defaultViewport: { width: 800, height: 600 },
    });

    const page = await browser.newPage();
    await page.setRequestInterception(true);
    page.on("request", (req) => {
      const resourceType = req.resourceType();
      if (["image", "stylesheet", "font", "media"].includes(resourceType)) {
        req.abort();
        return;
      }
      req.continue();
    });

    await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });

    const skillBtnFound = await page.evaluate(() => {
      const button = document.querySelector(".button--profile-skillCode") as HTMLElement | null;
      if (!button) {
        return false;
      }
      button.click();
      return true;
    });

    if (!skillBtnFound) {
      return NextResponse.json(
        { error: "닉네임이 잘못되었거나 문제가 발생하였습니다." },
        { status: 404 }
      );
    }

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await page.waitForSelector("div", { visible: true, timeout: 8000 });
    } catch {
      return NextResponse.json(
        { error: "스킬코드 모달이 열리지 않음" },
        { status: 404 }
      );
    }

    const code = await page.evaluate(() => {
      const codeDivs = Array.from(document.querySelectorAll("div"));
      const codeEl = codeDivs.find(
        (el) => el.textContent && /^[A-F0-9]{20,}$/.test(el.textContent.trim())
      );
      return codeEl?.textContent?.trim() ?? null;
    });

    if (!code) {
      return NextResponse.json(
        {
          error: "스킬코드를 찾을 수 없습니다.",
          hint: "페이지 구조가 바뀌었거나, 캐릭터 존재하지 않을 수도 있습니다.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({ code }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "크롤링 실패", detail: String(error) },
      { status: 500 }
    );
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}