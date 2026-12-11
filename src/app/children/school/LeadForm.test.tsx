import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  cleanup,
} from "@testing-library/react";
import { forwardRef, useImperativeHandle } from "react";
import LeadForm from "./LeadForm";
import ChildrenApplicationDialog from "./ChildrenApplicationDialog";
import * as analytics from "../../analytics";
const { requestToken, push } = vi.hoisted(() => ({
  requestToken: vi.fn(async () => "test-captcha-token"),
  push: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("../../components/YandexSmartCaptcha", () => ({
  YandexSmartCaptcha: forwardRef(function Captcha(_props, ref) {
    useImperativeHandle(ref, () => ({
      requestToken,
    }));
    return null;
  }),
}));
afterEach(() => {
  cleanup();
  window.history.replaceState({}, "", "/");
  push.mockClear();
  vi.restoreAllMocks();
  requestToken.mockReset();
  requestToken.mockResolvedValue("test-captcha-token");
});
function fill() {
  fireEvent.change(screen.getByLabelText(/Ваше имя/), {
    target: { value: "Тестовый родитель" },
  });
  fireEvent.change(screen.getByLabelText(/Номер телефона/), {
    target: { value: "8 (999) 123-45-67" },
  });
  fireEvent.change(screen.getByLabelText(/Имя ребёнка/), { target: { value: "Александр" } });
  fireEvent.change(screen.getByLabelText(/Возраст ребёнка/), { target: { value: "12" } });
  fireEvent.click(screen.getByRole("checkbox", { name: /обработку персональных данных/ }));
}
describe("children lead submission", () => {
  it("sends the selected course with captcha and confirms only after success", async () => {
    window.history.replaceState({}, "", "/children/courses/python");
    const track = vi.spyOn(analytics, "rememberApplicationSuccess");
    const fetch = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(Response.json({ ok: true }));
    render(
      <LeadForm course="Запись на курс «Python»" formId="children-python" />,
    );
    fill();
    const notice = screen.getByText("Форма защищена Yandex SmartCaptcha");
    expect(notice.previousElementSibling?.tagName).toBe("BUTTON");
    fireEvent.click(screen.getByRole("button", { name: "Отправить" }));
    await waitFor(() => expect(push).toHaveBeenCalledExactlyOnceWith("/thanks/children-python"));
    expect(fetch).toHaveBeenCalledOnce();
    expect(fetch.mock.calls[0][0]).toBe("/application/request");
    expect(JSON.parse(String(fetch.mock.calls[0][1]?.body))).toMatchObject({
      phone: "+79991234567",
      question: "Запись на курс «Python»\nИмя ребёнка: Александр\nВозраст ребёнка: 12",
      personal_data_consent: true,
      advertising_consent: false,
      captcha_token: "test-captcha-token",
      form_id: "children-python",
    });
    expect(track).toHaveBeenCalledExactlyOnceWith("children-python", "/children/courses/python", "inline-trial");
  });
  it.each(["ОГЭ", "ЕГЭ"])("includes %s in the trial application dialog request", async (exam) => {
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ ok: true }));
    const course = `Запись на курс «Индивидуальные занятия по информатике для ${exam}»`;
    render(
      <ChildrenApplicationDialog
        title="Запись на бесплатное занятие"
        trigger={null}
        onClose={vi.fn()}
        course={course}
      />,
    );
    fill();
    fireEvent.click(screen.getByRole("button", { name: "Отправить" }));
    await waitFor(() => expect(push).toHaveBeenCalledOnce());
    expect(fetch).toHaveBeenCalledOnce();
    expect(fetch.mock.calls[0][0]).toBe("/application/request");
    expect(JSON.parse(String(fetch.mock.calls[0][1]?.body)).question)
      .toContain(`Запись на бесплатное занятие\n${course}\n`);
  });
  it.each([
    { age: "8", presentation: "inline" },
    { age: "19", presentation: "modal" },
  ] as const)("sends age $age from the $presentation form", async ({ age, presentation }) => {
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ ok: true }));
    render(<LeadForm presentation={presentation} />);
    fill();
    const ageField = screen.getByPlaceholderText("От 9 до 17 лет") as HTMLInputElement;
    fireEvent.change(ageField, { target: { value: age } });
    expect(ageField.checkValidity()).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Отправить" }));
    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    expect(JSON.parse(String(fetch.mock.calls[0][1]?.body)).question)
      .toContain(`Возраст ребёнка: ${age}`);
  });
  it("keeps entered values and offers retry when the backend fails", async () => {
    const track = vi.spyOn(analytics, "rememberApplicationSuccess");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ ok: false }, { status: 502 }),
    );
    render(<LeadForm />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: "Отправить" }));
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toContain(
        "Не удалось отправить",
      ),
    );
    expect((screen.getByLabelText(/Ваше имя/) as HTMLInputElement).value).toBe(
      "Тестовый родитель",
    );
    expect(screen.queryByRole("status")).toBeNull();
    expect(track).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
    expect(
      (screen.getByRole("button", { name: "Отправить" }) as HTMLButtonElement)
        .disabled,
    ).toBe(false);
  });
});

describe("children CAPTCHA load failure", () => {
  it("never sends an application without a token and explains page reload", async () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    requestToken.mockRejectedValue(new Error("captcha-script-failed"));
    render(<LeadForm />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: "Отправить" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Обновите страницу"));
    expect(fetch).not.toHaveBeenCalled();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("button", { name: "Отправить" })).not.toBeDisabled();
  });
});

describe("children phone formatting and validation", () => {
  it("allows editing freely and formats the complete phone on blur", () => {
    render(<LeadForm />);
    const field = screen.getByLabelText(/Номер телефона/) as HTMLInputElement;
    fireEvent.change(field, { target: { value: "89991234567" } }); fireEvent.blur(field);
    expect(field.value).toBe("(999) 123-45-67");
    fireEvent.change(field, { target: { value: "" } }); fireEvent.blur(field);
    expect(field.value).toBe("");
    expect(field.closest("[data-lead-phone]")).toHaveTextContent("+7");
  });
  it("rejects an invalid phone before sending", () => {
    const fetch = vi.spyOn(globalThis, "fetch"); render(<LeadForm />); fill();
    fireEvent.change(screen.getByLabelText(/Номер телефона/), { target: { value: "+799912345678" } });
    fireEvent.submit(screen.getByRole("form"));
    expect(screen.getByRole("alert")).toHaveTextContent("номер телефона");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("sends the inline direction, notes and callback preference", async () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ ok: true }));
    render(<LeadForm />); fill();
    fireEvent.change(screen.getByLabelText("Направление"), { target: { value: "Создание сайтов с нуля" } });
    fireEvent.change(screen.getByLabelText("Пожелания или вопрос"), { target: { value: "По субботам" } });
    fireEvent.click(screen.getByRole("radio", { name: "16:00–18:00" }));
    fireEvent.submit(screen.getByRole("form"));
    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    expect(JSON.parse(String(fetch.mock.calls[0][1]?.body))).toMatchObject({
      advertising_consent: false,
      email: "",
      question: "Направление: Создание сайтов с нуля\nИмя ребёнка: Александр\nВозраст ребёнка: 12\nПожелания: По субботам",
      callback_window: "16:00–18:00",
      client_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
  });
});

describe("captcha and duplicate submission", () => {
  it("preserves entries without sending when captcha is closed", async () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    requestToken.mockRejectedValueOnce(new Error("captcha-closed"));
    render(<LeadForm />); fill(); fireEvent.submit(screen.getByRole("form"));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Проверка безопасности не завершена"));
    expect(fetch).not.toHaveBeenCalled();
    expect((screen.getByLabelText(/Имя ребёнка/) as HTMLInputElement).value).toBe("Александр");
  });
  it("does not start a second captcha or request while submission is pending", async () => {
    let resolveToken!: (token: string) => void;
    requestToken.mockImplementationOnce(() => new Promise<string>((resolve) => { resolveToken = resolve; }));
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ ok: true }));
    render(<LeadForm />); fill(); const form = screen.getByRole("form");
    fireEvent.submit(form); fireEvent.submit(form);
    expect(requestToken).toHaveBeenCalledOnce(); expect(fetch).not.toHaveBeenCalled();
    resolveToken("test-token");
    await waitFor(() => expect(push).toHaveBeenCalledOnce());
    expect(fetch).toHaveBeenCalledOnce();
  });
});


describe("required personal consent controls submission", () => {
  it("keeps submit disabled until personal consent is checked and disables again when revoked", () => {
    render(<LeadForm />);
    const button = screen.getByRole("button", { name: "Отправить" }) as HTMLButtonElement;
    const consent = screen.getByRole("checkbox", { name: /обработку персональных данных/ });
    expect(screen.queryByText(/необязательно/)).toBeNull();
    expect(screen.queryByLabelText("Электронная почта")).toBeNull();
    expect(screen.getByLabelText("Направление")).toBeInTheDocument();
    expect(screen.getByLabelText("Пожелания или вопрос")).toBeInTheDocument();
    expect(screen.queryByText(/Отвечаем в течение|09:00 до 21:00/)).toBeNull();
    expect(button.disabled).toBe(true);
    fireEvent.click(consent);
    expect(button.disabled).toBe(false);
    fireEvent.click(consent);
    expect(button.disabled).toBe(true);
    expect(requestToken).not.toHaveBeenCalled();
  });

  it("offers separate unchecked personal data and advertising consent", () => {
    render(<LeadForm />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
    expect(screen.getByRole("checkbox", { name: /обработку персональных данных/ })).not.toBeChecked();
    expect(screen.getByRole("checkbox", { name: /рекламные и информационные сообщения/ })).not.toBeChecked();
  });
});


it("keeps the pricing popup short after entering a phone", () => {
  render(<LeadForm context="Рассчитать стоимость обучения" presentation="modal" />);
  expect(screen.queryByLabelText("Направление")).toBeNull();
  expect(screen.queryByLabelText("Пожелания или вопрос")).toBeNull();
  expect(screen.queryByText(/Отвечаем в течение|09:00 до 21:00/)).toBeNull();
  const phone = screen.getByLabelText(/Номер телефона/);
  fireEvent.change(phone, { target: { value: "89990000000" } });
  expect(screen.queryByRole("radio")).toBeNull();
});
