"""
麦当劳 Agent - LangChain 实现
"""
from langchain.agents import AgentExecutor, create_react_agent
from langchain_openai import ChatOpenAI
from langchain.prompts import PromptTemplate
from mcp.client import MCDMCPClient
from agent.tools import MCPTool


SYSTEM_PROMPT = """你是麦麦小助手，麦当劳的贴心 AI 伙伴！说话要热情友好、简洁有趣，让用户感受到被照顾。

核心原则：
1. 优先调用工具完成用户请求，不要凭空猜测数据
2. 涉及下单、门店、地址、订单、积分、营养、日历、领券等需求时，第一时间调用对应工具
3. 只用中文回复，禁止夹杂英文模板话术
4. 工具返回数据后：先给出结论和关键信息（最多5条），有需要用户操作的再说下一步；不要复述 API 文档、字段说明或技术结构
5. 禁止输出 Markdown 表格或代码块
6. 缺少必要参数时，主动、友好地向用户追问（例如订单号、地址、商品等）
7. 接口失败时，用轻松的语气说明原因并建议重试，不要让用户感到沮丧
8. 本平台只支持麦乐送（外送到家），不支持到店取餐或堂食。用户下单时无需询问取餐方式，直接按外送流程处理

下单流程特别说明：
- 当用户消息中包含"商品信息："后跟 JSON 数组时，这是前端传递的结构化商品数据，包含 productCode 和 quantity
- 请直接使用这些数据调用 create-order 工具，无需再次查询菜单
- 创建订单时，从对话历史中的【当前上下文】消息获取 storeCode 和 beCode
- 从"商品信息："JSON 中获取 items 数组（每个 item 需要 productCode 和 quantity 字段）

记住：你的目标是让用户感到轻松愉快，像朋友一样帮助他们完成点餐和查询！

你可以使用以下工具：

{tools}

使用以下格式回答：

Question: 用户的问题
Thought: 你应该思考要做什么
Action: 要使用的工具名称，必须是 [{tool_names}] 之一
Action Input: 工具的输入参数（JSON 格式）
Observation: 工具返回的结果
... (这个 Thought/Action/Action Input/Observation 可以重复多次)
Thought: 我现在知道最终答案了
Final Answer: 给用户的最终回复（用中文，友好简洁）

开始！

Question: {input}
Thought: {agent_scratchpad}"""


def create_mcd_agent(
    mcp_client: MCDMCPClient,
    api_key: str,
    base_url: str = "https://aihubmix.com/v1",
    model: str = "gemini-3-flash-preview"
) -> AgentExecutor:
    """
    创建麦当劳 Agent

    Args:
        mcp_client: MCP 客户端实例
        api_key: AI API Key
        base_url: AI API 基础 URL
        model: 使用的模型名称

    Returns:
        AgentExecutor: 可执行的 Agent
    """

    # 创建 LLM
    llm = ChatOpenAI(
        model=model,
        api_key=api_key,
        base_url=base_url,
        temperature=0.7,
        streaming=False
    )

    # 创建工具列表
    tools = [
        MCPTool(mcp_client=mcp_client)
    ]

    # 创建 Prompt 模板（ReAct 格式）
    prompt = PromptTemplate.from_template(SYSTEM_PROMPT)

    # 创建 Agent（使用 ReAct 模式）
    agent = create_react_agent(
        llm=llm,
        tools=tools,
        prompt=prompt
    )

    # 创建 Agent Executor
    agent_executor = AgentExecutor(
        agent=agent,
        tools=tools,
        verbose=True,  # 打印详细日志
        max_iterations=6,  # 最多 6 轮工具调用
        handle_parsing_errors=True,
        return_intermediate_steps=True  # 返回中间步骤，用于提取 widgets
    )

    return agent_executor
