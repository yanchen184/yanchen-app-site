"""PAA 備考教練：ADK LlmAgent 掛 2 支 tool，資料取自官方 exam guide（2026-12-23 下載版）。

COACH_MODEL 環境變數選模型：
  scripted         規則式假模型，照問題選對 tool
  scripted-broken  規則式假模型，不管問什麼都呼叫 get_section(1)
  其他字串         交給 LiteLlm，例如 ollama_chat/hermes3-cpu
HOURS_KEY=unit 時，allocate_study_hours 回傳的 key 帶單位（section_1_hours）。
"""
import os
import re
from typing import AsyncGenerator

from google.adk.agents import LlmAgent
from google.adk.models.base_llm import BaseLlm
from google.adk.models.lite_llm import LiteLlm
from google.adk.models.llm_request import LlmRequest
from google.adk.models.llm_response import LlmResponse
from google.genai import types

SECTIONS = {
    1: ("Building agents using low-code tools", 13, "Workflow Builder, CX Agent Studio, Agent Search"),
    2: ("Using coding agents for application development", 17, "Antigravity, Claude Code on Google Cloud, MCP, Agents CLI"),
    3: ("Developing custom agents", 33, "ADK, Memory Bank, Vector Search, Agent Identity, Agent Registry, A2A"),
    4: ("Evaluating and deploying agentic workflows", 22, "ADK evalset, Gen AI evaluation service, Agent Runtime, Cloud Run, GKE"),
    5: ("Securing and governing agentic workflows", 15, "Agent Gateway, Agent Identity, Model Armor, HITL"),
}


def get_section(section: int) -> dict:
    """Return the official exam-guide section info (title, weight %, key tools) for section 1-5."""
    if section not in SECTIONS:
        return {"error": f"Section {section} does not exist. The exam guide has sections 1-5."}
    title, weight, tools = SECTIONS[section]
    return {"section": section, "title": title, "weight_percent": weight, "key_tools": tools}


def allocate_study_hours(total_hours: int) -> dict:
    """Split total study hours across the 5 sections proportional to official exam weights."""
    suffix = "_hours" if os.environ.get("HOURS_KEY") == "unit" else ""
    return {f"section_{k}{suffix}": round(total_hours * v[1] / 100, 1) for k, v in SECTIONS.items()}


class ScriptedLlm(BaseLlm):
    """不呼叫任何 LLM：第一輪用正規式選 tool，第二輪把 tool 結果寫成回答。"""

    broken: bool = False

    async def generate_content_async(
        self, llm_request: LlmRequest, stream: bool = False
    ) -> AsyncGenerator[LlmResponse, None]:
        last = llm_request.contents[-1]
        tool_result = next((p.function_response for p in last.parts if p.function_response), None)
        if tool_result is not None:
            yield LlmResponse(content=types.Content(role="model", parts=[types.Part(text=_answer(tool_result.response))]))
            return
        question = "".join(p.text or "" for p in last.parts)
        name, args = _route(question)
        if self.broken:
            name, args = "get_section", {"section": 1}
        call = types.FunctionCall(name=name, args=args)
        yield LlmResponse(content=types.Content(role="model", parts=[types.Part(function_call=call)]))


def _route(question: str) -> tuple[str, dict]:
    hours = re.search(r"(\d+)\s*(?:hours|小時)", question)
    if hours:
        return "allocate_study_hours", {"total_hours": int(hours.group(1))}
    section = re.search(r"[Ss]ection\s*(\d+)", question)
    return "get_section", {"section": int(section.group(1)) if section else 1}


def _answer(result: dict) -> str:
    if "error" in result:
        return result["error"]
    if "section" in result:
        return (f"Section {result['section']} ({result['title']}) is {result['weight_percent']}% "
                f"of the exam; key tools: {result['key_tools']}.")
    return "Study plan: " + ", ".join(f"{k.removesuffix('_hours').replace('_', ' ')} {v} hours" for k, v in result.items()) + "."


def build_model(name: str) -> BaseLlm:
    if name.startswith("scripted"):
        return ScriptedLlm(model=name, broken=name.endswith("broken"))
    return LiteLlm(model=name, api_base=os.environ.get("OLLAMA_API_BASE", "http://127.0.0.1:11434"))


root_agent = LlmAgent(
    name="paa_coach",
    model=build_model(os.environ.get("COACH_MODEL", "scripted")),
    instruction=(
        "You are a study coach for the Google Cloud Professional Agentic Architect exam. "
        "Always call get_section for questions about a specific section, and "
        "allocate_study_hours for study-plan questions. Never invent weights. "
        "Answer in one short English sentence using only the tool result."
    ),
    tools=[get_section, allocate_study_hours],
)
